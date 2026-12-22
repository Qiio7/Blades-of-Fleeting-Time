import os
import json
import random
import copy
import requests
import pandas as pd
from pypinyin import pinyin, Style

TARGET_ROW_IDS = [
    "DL001-V6", "DL001-V7", "DL004-V7", "DL007-V6", "DL007-V7", "DL008-V7",
    "DL016-V6", "DL018-V7", "DL019-V6", "DL020-V6", "DL020-V7", "DL021-V7",
    "DL022-V6", "DL023-V6", "DL023-V7", "DL024-V7", "DL025-V6", "DL026-V6",
    "DL026-V7", "DL028-V7", "DL029-V6", "DL029-V7", "DL030-V6", "DL032-V6",
    "DL034-V7", "DL036-V6", "DL036-V7", "DL037-V7", "DL038-V6", "DL038-V7",
    "DL039-V6", "DL039-V7", "DL040-V6", "DL040-V7", "DL041-V6", "DL041-V7",
    "DL043-V6", "DL045-V6", "DL046-V6", "DL047-V6", "DL047-V7", "DL048-V6",
    "DL053-V6", "DL053-V7", "DL054-V6", "DL056-V7", "DL057-V7", "DL059-V6",
    "DL060-V6", "DL062-V6", "DL062-V7", "DL063-V6", "DL063-V7", "DL064-V7",
    "DL065-V6", "DL066-V6", "DL066-V7", "DL068-V6", "DL069-V6", "DL070-V6",
    "DL071-V7", "DL073-V7", "DL075-V6",
]


# 自动获取脚本所在的文件夹路径
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ================= 配置区 =================
COMFY_URL = "http://127.0.0.1:8188"
WORKFLOW_FILE = os.path.join(BASE_DIR, "workflow_api.json")
EXCEL_FILE = os.path.join(BASE_DIR, "人物_nsfw_final_v10.xlsx")
SHEET_NAME = 0

TARGET_VARIANTS = ["V1", "V2", "V3", "V4", "V5", "V6", "V7"]
START_FROM_ROW_ID = "DL001-V6"
DEFAULT_COUNT = 3   # 直接按回车时的默认张数（1~5）
# =========================================


def name_to_short_pinyin(name: str) -> str:
    name = str(name).strip()
    if not name:
        return "Unknown"
    first_full = pinyin(name[0], style=Style.NORMAL)[0][0].capitalize()
    rest_initials = "".join(
        pinyin(ch, style=Style.FIRST_LETTER)[0][0].upper()
        for ch in name[1:]
    )
    return first_full + rest_initials


def find_target_nodes(workflow: dict):
    char_node_id = save_node_id = gen_node_id = None
    for nid, node in workflow.items():
        inputs = node.get("inputs", {})
        ctype = node.get("class_type", "")
        if "character1" in inputs and "character1_uc" in inputs:
            char_node_id = nid
        if "filename_prefix" in inputs:
            save_node_id = nid
        if "seed" in inputs and ("NAI" in ctype or "Generator" in ctype):
            gen_node_id = nid
    if not char_node_id or not save_node_id:
        raise RuntimeError("未找到目标节点，请检查 workflow_api.json")
    return char_node_id, save_node_id, gen_node_id


def send_one(base_workflow, char_nid, save_nid, gen_nid, pos, neg, prefix):
    wf = copy.deepcopy(base_workflow)
    wf[char_nid]["inputs"]["character1"] = pos
    wf[char_nid]["inputs"]["character1_uc"] = neg
    wf[save_nid]["inputs"]["filename_prefix"] = prefix
    if gen_nid and "seed" in wf[gen_nid]["inputs"]:
        wf[gen_nid]["inputs"]["seed"] = random.randint(1, 2**32 - 1)
    resp = requests.post(f"{COMFY_URL}/prompt", json={"prompt": wf}, timeout=15)
    if resp.status_code != 200:
        print(f"❌ 提交失败: {resp.text}")
        return False
    return True


def main():
    with open(WORKFLOW_FILE, "r", encoding="utf-8") as f:
        base_workflow = json.load(f)

    char_nid, save_nid, gen_nid = find_target_nodes(base_workflow)
    df = pd.read_excel(EXCEL_FILE, sheet_name=SHEET_NAME)
    if TARGET_ROW_IDS:
        df = df[df["行编号"].astype(str).str.strip().isin(TARGET_ROW_IDS)].reset_index(drop=True)

    df = df[df["变体"].isin(TARGET_VARIANTS)].reset_index(drop=True)

    if START_FROM_ROW_ID:
        matches = df.index[df["行编号"] == START_FROM_ROW_ID].tolist()
        if matches:
            df = df.iloc[matches[0]:].reset_index(drop=True)

    idx = 0
    total = len(df)
    print(f"✅ 已加载 {total} 条待生成记录（合规人工单次触发模式）")
    print(f"操作说明：[1~5]=生成指定张数 | [直接回车]=默认生成{DEFAULT_COUNT}张 | [n]=下一条 | [q]=退出\n")

    while idx < total:
        row = df.iloc[idx]
        row_id = str(row["行编号"]).strip()
        variant = str(row["变体"]).strip()
        name = str(row["人物"]).strip()
        pos = str(row["正向提示词"]).strip()
        neg = str(row["负向提示词"]).strip()

        short_py = name_to_short_pinyin(name)
        if variant in ("V6", "V7"):
            prefix = f"{short_py}_NSFW"
        else:
            prefix = short_py

        print(f"--- [{idx + 1}/{total}] {row_id} | {name} | 前缀: {prefix} ---")

        while True:
            cmd = input(f"👉 输入 1~5 出图 (直接回车={DEFAULT_COUNT}张) | r=刷新当前词 | n=下一条 | q=退出 : ").strip().lower()

            if cmd == "":
                count = DEFAULT_COUNT
            elif cmd == "r":
                df_new = pd.read_excel(EXCEL_FILE, sheet_name=SHEET_NAME)
                hit = df_new[df_new["行编号"].astype(str).str.strip() == row_id]
                if not hit.empty:
                    pos = str(hit.iloc[0]["正向提示词"]).strip()
                    neg = str(hit.iloc[0]["负向提示词"]).strip()
                    print(f"   🔄 已重新读取 {row_id} 的最新提示词，直接输 1~5 即可按新词出图")
                else:
                    print(f"   ⚠️ 表格里没找到 {row_id}")
                continue

            elif cmd.isdigit() and 1 <= int(cmd) <= 5:
                count = int(cmd)
            elif cmd == "n":
                idx += 1
                break
            elif cmd == "q":
                print(f"已退出。下次断点续跑可填 START_FROM_ROW_ID = \"{row_id}\"")
                return
            else:
                print("   ⚠️ 请输入 1~5 之间的数字，或直接回车/输入 n/q。")
                continue

            sent = 0
            for _ in range(count):
                if send_one(base_workflow, char_nid, save_nid, gen_nid, pos, neg, prefix):
                    sent += 1
            print(f"   已连续入队 {sent} 张到 ComfyUI（等这批出完看图，不满意可再输 1~5 补抽，满意输入 n）")

    print("🎉 全部处理完成！")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback
        traceback.print_exc()
        input("\n❌ 程序出错，按回车关闭窗口...")
