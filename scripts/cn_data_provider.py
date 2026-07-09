#!/usr/bin/env python3
import argparse
import contextlib
import datetime as dt
import json
import sys


AKSHARE_DOC_URL = "https://akshare.akfamily.xyz/data/stock/stock.html"
BAOSTOCK_DOC_URL = "http://baostock.com/baostock/index.php/Python_API文档"


def emit(payload, exit_code=0):
    print(json.dumps(payload, ensure_ascii=False))
    return exit_code


def import_or_report(module_name):
    try:
        return __import__(module_name)
    except ImportError:
        return None


def fetch_akshare(symbol):
    akshare = import_or_report("akshare")

    if akshare is None:
        return {
            "ok": False,
            "provider": "akshare",
            "error": "missing_python_package",
            "detail": "需要先安装 Python 包 akshare，默认不开启外部数据调用。",
            "source_url": AKSHARE_DOC_URL,
        }

    info_rows = []
    history_rows = []

    if symbol:
        info_df = akshare.stock_individual_info_em(symbol=symbol)
        info_rows = info_df.head(30).to_dict(orient="records")

        history_df = akshare.stock_zh_a_hist(symbol=symbol, period="daily", adjust="")
        history_rows = history_df.tail(5).to_dict(orient="records")

    return {
        "ok": True,
        "provider": "akshare",
        "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "freshness_note": "AkShare 数据来自第三方聚合接口，必须在 UI 中标注抓取时间和来源，不能替代官方披露。",
        "source_url": AKSHARE_DOC_URL,
        "data": {
            "symbol": symbol,
            "individual_info_rows": info_rows,
            "recent_daily_rows": history_rows,
        },
    }


def fetch_baostock(symbol, exchange):
    baostock = import_or_report("baostock")

    if baostock is None:
        return {
            "ok": False,
            "provider": "baostock",
            "error": "missing_python_package",
            "detail": "需要先安装 Python 包 baostock，默认不开启外部数据调用。",
            "source_url": BAOSTOCK_DOC_URL,
        }

    code = f"{exchange.lower()}.{symbol}" if symbol and exchange else ""
    with contextlib.redirect_stdout(sys.stderr):
        login_result = baostock.login()

    if login_result.error_code != "0":
        return {
            "ok": False,
            "provider": "baostock",
            "error": "login_failed",
            "detail": login_result.error_msg,
            "source_url": BAOSTOCK_DOC_URL,
        }

    try:
        basic_rows = []
        history_rows = []

        if code:
            basic = baostock.query_stock_basic(code=code)
            while basic.error_code == "0" and basic.next():
                basic_rows.append(dict(zip(basic.fields, basic.get_row_data())))

            end_date = dt.date.today()
            start_date = end_date - dt.timedelta(days=14)
            history = baostock.query_history_k_data_plus(
                code,
                "date,code,open,high,low,close,volume,amount",
                start_date=start_date.isoformat(),
                end_date=end_date.isoformat(),
                frequency="d",
                adjustflag="3",
            )
            while history.error_code == "0" and history.next():
                history_rows.append(dict(zip(history.fields, history.get_row_data())))

        return {
            "ok": True,
            "provider": "baostock",
            "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(),
            "freshness_note": "Baostock 数据适合补充 A 股基础资料和历史行情，研究结论仍需官方公告或监管披露交叉验证。",
            "source_url": BAOSTOCK_DOC_URL,
            "data": {
                "code": code,
                "basic_rows": basic_rows[:10],
                "recent_daily_rows": history_rows[-5:],
            },
        }
    finally:
        with contextlib.redirect_stdout(sys.stderr):
            baostock.logout()


def main():
    parser = argparse.ArgumentParser(description="Fin mind CN data provider bridge")
    parser.add_argument("--provider", choices=["akshare", "baostock"], required=True)
    parser.add_argument("--query", required=True)
    parser.add_argument("--symbol", default="")
    parser.add_argument("--exchange", default="")
    args = parser.parse_args()

    try:
        if args.provider == "akshare":
            return emit(fetch_akshare(args.symbol))
        if args.provider == "baostock":
            return emit(fetch_baostock(args.symbol, args.exchange))
    except Exception as exc:
        return emit(
            {
                "ok": False,
                "provider": args.provider,
                "error": "provider_exception",
                "detail": str(exc),
            },
            exit_code=1,
        )

    return emit({"ok": False, "provider": args.provider, "error": "unknown_provider"}, exit_code=1)


if __name__ == "__main__":
    sys.exit(main())
