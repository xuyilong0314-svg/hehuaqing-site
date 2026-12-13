#!/usr/bin/env python3
"""Build a single observational digest. Python 3.9+, no keys, storage or publishing.

Stdout contains only a complete JSON issue. Network, freshness and coverage
failures are fatal. All timestamps on the page use China Standard Time.
"""

import json
import math
import re
import ssl
import subprocess
import sys
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone
from statistics import median


BJ = timezone(timedelta(hours=8))
FIRST_DAY = date(2026, 12, 13)
HOUR = timedelta(hours=1)
MINUTE = timedelta(minutes=1)
FEED = "https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json"
PLOT = "https://www.spaceweather.gov/products/solar-wind"
REFS = [["NOAA 太阳风交互图与历史记录", PLOT], ["NOAA 分钟数据（滚动更新）", FEED]]
LIMIT = 12 * 1024 * 1024
METRICS = (
    ("proton_speed", "质子速度", "千米/秒", 1, 5000),
    ("proton_density", "质子数密度", "个/立方厘米", 2, 100000),
    ("proton_temperature", "质子温度", "开尔文", 0, 1000000000),
)


def fetch():
    req = urllib.request.Request(FEED, headers={
        "User-Agent": "DailySolarObservations/1.0",
        "Accept": "application/json", "Cache-Control": "no-cache",
    })
    ctx = ssl.create_default_context()
    for attempt in range(3):
        try:
            try:
                with urllib.request.urlopen(req, timeout=24, context=ctx) as response:
                    if response.status != 200 or response.geturl() != FEED:
                        raise ValueError("NOAA 接口地址或 HTTP 状态异常")
                    raw = response.read(LIMIT + 1)
            except urllib.error.URLError as exc:
                # System Python on older macOS can receive an early TLS EOF.
                # Its built-in curl retains certificate validation and uses no
                # user configuration or redirects. Linux uses urllib alone.
                if sys.platform != "darwin" or not isinstance(exc.reason, ssl.SSLEOFError):
                    raise
                raw = subprocess.run(
                    ["/usr/bin/curl", "-q", "--fail", "--silent", "--show-error",
                     "--proto", "=https", "--max-time", "25", "--max-filesize",
                     str(LIMIT), FEED], check=True, stdout=subprocess.PIPE, timeout=28,
                ).stdout
            if len(raw) > LIMIT:
                raise ValueError("接口返回超出容量上限")
            return json.loads(raw)
        except (OSError, subprocess.SubprocessError, json.JSONDecodeError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def sample(rows, now):
    """Choose 12 elapsed hours, with a 15 minute reporting buffer."""
    if not isinstance(rows, list) or not rows:
        raise ValueError("缺少 NOAA 分钟观测")
    end = (now - 15 * MINUTE).replace(minute=0, second=0, microsecond=0)
    start = end - 12 * HOUR
    readings = {}
    sources = set()
    latest = None
    for row in rows:
        if row.get("active") is not True or row.get("overall_quality") != 0:
            continue
        stamp = datetime.fromisoformat(row["time_tag"].replace("Z", "+00:00"))
        if stamp.tzinfo is None:
            stamp = stamp.replace(tzinfo=timezone.utc)
        stamp = stamp.astimezone(BJ)
        if stamp > now + MINUTE:
            raise ValueError("观测时间超前")
        if stamp < start or stamp > now:
            continue
        values = tuple(row.get(field) for field, *_ in METRICS)
        if not all(type(v) in (float, int) and math.isfinite(v) and 0 < v < m[-1]
                   for v, m in zip(values, METRICS)):
            continue
        latest = max(stamp, latest) if latest is not None else stamp
        if stamp >= end:
            continue
        source = row.get("source")
        if not isinstance(source, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,24}", source):
            raise ValueError("观测平台标识缺失或异常")
        sources.add(source)
        idx = (stamp - start) // MINUTE
        if idx in readings and readings[idx] != values:
            raise ValueError("同一分钟有冲突记录")
        readings[idx] = values
    if latest is None or now - latest > 45 * MINUTE:
        raise ValueError("缺少最近 45 分钟内有效观测")
    if len(sources) != 1:
        raise ValueError("12 小时内主观测平台切换或缺测，无法直接对比")
    slots = [[readings[i] for i in range(h * 120, (h + 1) * 120) if i in readings]
             for h in range(6)]
    if min(map(len, slots)) < 108:
        raise ValueError("至少一段两小时的有效分钟不足 90%")
    return end, next(iter(sources)), slots


def stats(rows):
    return tuple(median(column) for column in zip(*rows))


def format_value(value, digits):
    out = f"{value:,.{digits}f}"
    return out if float(out.replace(",", "")) > 0 else f"{value:.3g}"


def change(a, b):
    percent = (b / a - 1) * 100
    if abs(percent) < 0.05:
        return "变化不足 0.05%"
    return ("上升" if percent > 0 else "下降") + f" {abs(percent):.1f}%"


def block(title, text, **extras):
    return {"title": title, "text": text, "refs": REFS, **extras}


def make_issue(rows, now):
    now = now.astimezone(BJ)
    day = now.date()
    no = (day - FIRST_DAY).days + 1
    if no < 1:
        raise ValueError("日期早于创刊日")
    end, source, slots = sample(rows, now)
    start, mid = end - 12 * HOUR, end - 6 * HOUR
    first = sum(slots[:3], [])
    last = sum(slots[3:], [])
    a, b = stats(first), stats(last)
    speeds = [stats(group)[0] for group in slots]
    current = format_value(b[0], 1)
    first_time = f"{start:%m月%d日 %H:%M}"
    end_time = f"{end:%m月%d日 %H:%M}"
    period = f"{first_time} 至 {end_time}"
    counts = f"{len(first)} 和 {len(last)}"
    notes = (
        "将每分钟的速度从低到高排列，取中间位置的读数。这一数值描述典型速度，短暂的峰值对它影响较小。",
        "密度回答每立方厘米里有多少个质子。比较两段的读数时，先看单位和采样位置是否一致。",
        "这里的温度反映质子热运动的程度，和地面气温含义不同。温度与太阳风整体流动速度需要分开阅读。",
    )
    facts, briefs = [], []
    for i, (_, name, unit, digits, _) in enumerate(METRICS):
        left, right = format_value(a[i], digits), format_value(b[i], digits)
        comparison = change(a[i], b[i])
        facts.append(f"{name}中位数 {right} {unit}，较前段{comparison}。")
        briefs.append(block(
            f"{name}中位数{comparison}",
            f"前六小时为 {left} {unit}，后六小时为 {right} {unit}。{notes[i]}",
            tag=("速度", "密度", "温度")[i],
        ))
    rising = sum(x < y for x, y in zip(speeds, speeds[1:]))
    falling = sum(x > y for x, y in zip(speeds, speeds[1:]))
    peak = max(row[0] for row in last)
    span = (max(speeds) - min(speeds)) / min(speeds) * 100
    models = (
        ("中位数", "一个尖峰能代表六小时吗？",
         f"后六小时速度最高的有效分钟读数为 {format_value(peak, 1)} 千米/秒，中位数为 {current} 千米/秒。"
         "用中位数描述典型水平，用峰值研究极端情形。只保留其中一个，另一个问题就失去了答案。"),
        ("时间尺度", "把六小时拆开，还能看见相同的方向吗？",
         f"六个两小时区间之间有五次比较，其中 {rising} 次上升、{falling} 次下降、{5-rising-falling} 次持平。"
         "把它们与前后半段的变化对照，找一找汇总数字中被掩盖的短时起伏。"),
        ("缺失偏差", "没记录到的分钟，可能有什么不同？",
         f"前后两段分别缺少 {360-len(first)} 和 {360-len(last)} 个有效分钟。"
         "缺测集中在极端时刻会改变统计结果。记录齐全时，仍需核对仪器偏差和时间窗口。"),
    )
    name, title, text = models[(no - 1) % len(models)]
    tomorrow = end + timedelta(days=1)
    new_start = tomorrow - 6 * HOUR
    return {
        "date": day.isoformat(), "time": now.strftime("%H:%M"), "no": no,
        "edition": "数据简版",
        "title": f"太阳风十二小时｜质子速度中位数{change(a[0], b[0])}",
        "lead": f"数据简版仅含空间天气观测。北京时间 {period}，以 {mid:%H:%M} 为界，比较前后两个六小时。",
        "topics": ["太阳风", "空间天气", "数据阅读"],
        "facts": facts, "briefs": briefs,
        "chart": {
            "title": "每两小时的质子速度中位数（横轴为北京时间起点）",
            "labels": [(start + 2 * i * HOUR).strftime("%H:%M") for i in range(6)],
            "values": [round(v, 1) for v in speeds], "unit": "千米/秒", "refs": REFS,
        },
        "feature": {"title": "把十二小时拆成六段", "sections": [
            block("从哪里测量",
                  f"美国国家海洋和大气管理局（NOAA）空间天气预报中心提供地球上游的太阳风观测。"
                  f"本期使用 {source} 平台的分钟记录。速度、密度、温度取自同一批有效分钟，三项数据共享一个来源。"),
            block("如何复算",
                  f"在 NOAA 交互图选择 {source}，按世界时查看 {start.astimezone(timezone.utc):%m-%d %H:%M} 至 "
                  f"{end.astimezone(timezone.utc):%m-%d %H:%M}，含起点、不含终点。"
                  f"分钟表选 active 为真、overall_quality 为 0 且三项观测均有效的行。前后两段各应有 360 分钟，实际采用 {counts} 分钟。"
                  "每段独立求中位数，用未舍入值计算变化率。滚动数据会更新，历史图可能重采样或修订。"),
            block("读数能说明什么",
                  "这些数值只描述这段时间的观测环境。仅凭三项质子数据无法判断地面会发生什么。"
                  "本版由固定程序计算，文字模板由 AI 辅助编写，未调用模型解读当日数据。所有比较均由本站计算，不代表 NOAA 的预报。"),
        ]},
        "model": block(title, text, name=name),
        "signals": [
            block("看过程", f"相邻两小时的速度中位数有 {rising} 次上升、{falling} 次下降、{5-rising-falling} 次持平。"),
            block("看幅度", f"六段速度中位数从最低 {min(speeds):.1f} 到最高 {max(speeds):.1f} 千米/秒。最高值比最低值高 {span:.1f}%。"),
            block("看样本", f"按时间先后，每两小时纳入的有效分钟数依次是 {'、'.join(str(len(s)) for s in slots)}。每段至少保留 108 分钟才刊出。"),
        ],
        "quiz": {
            "question": f"北京时间 {new_start:%m月%d日 %H:%M} 至 {tomorrow:%m月%d日 %H:%M}，"
                        f"同平台的速度中位数会超过 {current} 千米/秒吗？",
            "due": tomorrow.date().isoformat(),
            "yes": f"按相同口径计算，中位数高于 {current} 千米/秒。",
            "no": f"按相同口径计算，中位数不高于 {current} 千米/秒。",
            "verdict": "暂不预测。先写下自己的把握，再按相同时间与样本标准核对。平台切换或覆盖不足时留作未验证。",
            "refs": REFS,
        },
        "closing": "如果把观察时段缩短一半，你愿意保留刚才的判断吗？",
        "reviews": [], "month": [],
    }


def main():
    try:
        issue = make_issue(fetch(), datetime.now(BJ))
        output = json.dumps(issue, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    except Exception as exc:
        print(f"未生成数据简版。{type(exc).__name__} {exc}", file=sys.stderr)
        return 1
    sys.stdout.buffer.write((output + "\n").encode("utf-8"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
