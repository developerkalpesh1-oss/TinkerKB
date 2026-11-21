# LANGUAGE-SPECIFIC NLP CORPUS (zh)
# Exempt from English-only cleanup under apps/api.
"""Chinese literals required by NLP, locale, or encoding regression tests."""

from __future__ import annotations

# --- CJK tokenization / estimates ---
CJK_HELLO_WORLD = "\u4f60\u597d\u4e16\u754c"

# --- zh default locale (SearchContext empty, streaming stubs) ---
SOCIAL_GREETING = "\u4f60\u597d"
SOCIAL_GREETING_BANG = "\u4f60\u597d！"
PUNCTUATION_IDEOGRAPHIC_FULL_STOP = "！"
STUB_SUMMARY_ZH = "\u6458\u8981"
EMPTY_RESPONSE_TEMPLATE = "\u62b1\u6b49，\u6211\u6682\u65f6\u6ca1\u6709\u67e5\u5230\u76f8\u5173\u8d44\u6599。"

# --- AnyDoc / encoding samples ---
DOCX_TITLE_QUARTERLY_COST = "\u5b63\u5ea6\u6210\u672c\u62a5\u544a"
DOCX_BODY_COST_INCREASE = "\u6750\u6599\u6210\u672c\u540c\u6bd4\u4e0a\u5347 12%。"
CSV_FILENAME_ZH = "\u6210\u672c.csv"
DOCX_FILENAME_ZH = "\u62a5\u544a.docx"
CSV_GB18030_ROWS = "\u59d3\u540d,\u57ce\u5e02,\u91d1\u989d\n\u5f20\u4e09,\u5317\u4eac,120\n"
CSV_HEADER_NAME = "\u59d3\u540d"
CSV_ROW_ZHANG_SAN = "\u5f20\u4e09"
CSV_ROW_BEIJING = "\u5317\u4eac"
ANYDOC_OCR_PAGE_SINGLE = "\u7b2c 1 \u9875（\u5171 1 \u9875）"

# --- Chunk / embedding fixtures ---
CHUNK_HEADING_SECTION = "\u7ae0\u8282\u6807\u9898"
CHUNK_BODY_TEXT = "\u6b63\u6587\u5185\u5bb9"

# --- Agentic: tool-routing queries (zh heuristics) ---
QUERY_WHAT_TIME = "\u73b0\u5728\u51e0\u70b9"
QUERY_RECOMMEND = "\u63a8\u8350\u4e00\u4e0b"
QUERY_RECENT_AGENT_NEWS = "\u6700\u8fd1 Agent \u6709\u4ec0\u4e48\u53d1\u5c55？"
QUERY_RECENT_CHATGPT = "\u6700\u8fd1 ChatGPT \u6709\u54ea\u4e9b\u66f4\u65b0？"
QUERY_CHATGPT_LAST_3_MONTHS = "\u8fc7\u53bb\u4e09\u4e2a\u6708 ChatGPT \u6709\u54ea\u4e9b\u66f4\u65b0？"
QUERY_RECENT_VIBE = "\u6700\u8fd1\u600e\u4e48\u6837"
QUERY_LAST_WEEK_VIBE = "\u4e0a\u5468\u600e\u4e48\u6837"
QUERY_SUMMARIZE_RELEASE_PROCESS = "\u603b\u7ed3\u77e5\u8bc6\u5e93\u91cc\u7684\u53d1\u5e03\u6d41\u7a0b"
QUERY_VERIFY_DATA = "\u8bf7\u641c\u7d22\u5e76\u6838\u5b9e\u8fd9\u9879\u6570\u636e"
QUERY_POLISH_PASSAGE = "\u628a\u8fd9\u6bb5\u8bdd\u6da6\u8272\u4e00\u4e0b"
QUERY_KB_LOOKUP = "\u67e5\u77e5\u8bc6\u5e93"
QUERY_GREETING_ALT = "\u5728\u5417？"
QUERY_THANKS = "\u8c22\u8c22\u4f60"
QUERY_WHO_ARE_YOU = "\u4f60\u662f\u8c01\u5440？"

# --- Agentic: prompt preview labels (must match zh_locale_corpus) ---
PREVIEW_LABEL_SYSTEM = "【\u7cfb\u7edf\u6307\u4ee4】"
PREVIEW_LABEL_HISTORY_ASSISTANT = "【\u5386\u53f2 · \u52a9\u624b】"
PREVIEW_LABEL_CURRENT_QUESTION = "【\u5f53\u524d\u95ee\u9898】"
PREVIEW_LABEL_CURRENT_SCENE = "【\u5f53\u524d\u573a\u666f】"

# --- Agentic: needles in zh system guidance (substrings of zh_locale_corpus._GUIDANCE_ZH) ---
NEEDLE_TIME_IS_DYNAMIC_FACT = "\u5f53\u524d\u65e5\u671f\u548c\u65f6\u95f4\u662f\u52a8\u6001\u4e8b\u5b9e"
NEEDLE_ABSOLUTE_DATES_IN_SEARCH = "\u7edd\u5bf9\u65e5\u671f、\u5408\u9002\u7684\u65f6\u95f4\u7a97\u53e3\u548c\u67e5\u8be2\u5bf9\u8c61"
NEEDLE_NO_STALE_YEAR = "\u4e0d\u5f97\u6cbf\u7528\u65e7\u5bf9\u8bdd、\u6a21\u578b\u8bb0\u5fc6\u6216\u7528\u6237\u793a\u4f8b\u4e2d\u7684\u5e74\u4efd"
NEEDLE_MATERIAL_DELIVERABLE = "\u5b9e\u8d28\u6539\u53d8\u7ed3\u8bba\u6216\u4ea4\u4ed8\u7269"
NEEDLE_REASONABLE_DEFAULTS = "\u5408\u7406\u9ed8\u8ba4\u503c"
NEEDLE_USABLE_RESULT = "\u53ef\u76f4\u63a5\u4f7f\u7528\u7684\u7ed3\u679c"
NEEDLE_NO_LONG_COT = "\u4e0d\u8981\u8f93\u51fa\u5197\u957f\u7684\u5185\u90e8\u601d\u7ef4\u8fc7\u7a0b"
NEEDLE_FIRST_PARTY_DOCS = "\u5b98\u65b9\u516c\u544a、\u4ea7\u54c1\u6587\u6863、\u539f\u59cb\u6570\u636e"
NEEDLE_TWO_INDEPENDENT_SOURCES = "\u81f3\u5c11\u4e24\u4e2a\u76f8\u4e92\u72ec\u7acb\u7684\u6765\u6e90\u4ea4\u53c9\u6838\u9a8c"
NEEDLE_CLICKABLE_SOURCE = "\u5173\u952e\u5916\u90e8\u4e8b\u5b9e\u5c31\u5fc5\u987b\u5728\u5bf9\u5e94\u8bba\u65ad\u9644\u8fd1\u9644\u4e0a\u53ef\u70b9\u51fb\u7684\u76f4\u63a5\u6765\u6e90"
NEEDLE_GET_ENTITY = "get_entity \u505a\u5b9e\u4f53\u6d88\u6b67\u548c\u5f62\u6210\u540e\u7eed\u68c0\u7d22\u8bcd"
NEEDLE_SOCIAL_NO_SEARCH = "\u5bd2\u6684、\u81f4\u8c22、\u544a\u522b、\u8eab\u4efd\u8be2\u95ee\u5e94\u76f4\u63a5\u56de\u7b54，\u4e0d\u8c03\u7528\u68c0\u7d22"
NEEDLE_CLARIFY_NOT_SEARCH = "\u4e0d\u80fd\u7528\u641c\u7d22\u4ee3\u66ff\u6f84\u6e05"

# --- Agentic: SearchContextTool description needles ---
NEEDLE_KB_ONLY = "\u4ec5\u5f53\u56de\u7b54\u4f9d\u8d56\u5df2\u6302\u8f7d\u77e5\u8bc6\u5e93"
NEEDLE_NO_CHITCHAT_SEARCH = "\u4e0d\u8981\u7528\u4e8e\u5bd2\u6684、\u81f4\u8c22、\u8eab\u4efd\u8be2\u95ee、\u7eaf\u521b\u4f5c、\u7b80\u5355\u8ba1\u7b97"
NEEDLE_NO_SEARCH_FOR_CLARIFY = "\u4e0d\u80fd\u7528\u68c0\u7d22\u4ee3\u66ff\u6f84\u6e05"

# --- Experience / OpenAI stub queries ---
QUERY_EXPENSE_POLICY = "\u516c\u53f8\u7684\u62a5\u9500\u6d41\u7a0b\u662f\u600e\u6837\u7684？"
QUERY_PRODUCT_PRICING = "\u4ecb\u7ecd\u4e00\u4e0b\u4ea7\u54c1\u5b9a\u4ef7"

# --- Chatbot connectivity ---
CHATBOT_CONNECT_OK_DRAFT = "\u8fde\u63a5\u6210\u529f · openai / draft"
CHATBOT_CONNECT_OK_LOCAL = "\u8fde\u63a5\u6210\u529f · openai / local-model"

# --- Agentic: fixture labels ---
AGENT_NAME_TEST = "\u6d4b\u8bd5\u52a9\u624b"
HISTORY_USER_QUESTION = "\u5386\u53f2\u95ee\u9898"
HISTORY_ASSISTANT_ANSWER = "\u5386\u53f2\u56de\u7b54"
CURRENT_USER_QUESTION = "\u5f53\u524d\u95ee\u9898"
SCENE_LOCAL_KB = "\u9650\u5b9a\u672c\u5730\u77e5\u8bc6\u5e93"
SCENE_PRODUCT_DOCS = "\u9650\u5b9a\u4ea7\u54c1\u8d44\u6599"
CJK_REPEAT_CHAR = "\u5b57"

# --- AnyDoc HTTP ingestion samples ---
ANYDOC_ACCEPTANCE_TITLE = "\u9a8c\u6536\u8d44\u6599"
ANYDOC_ACCEPTANCE_BODY = "\u4ea7\u54c1A\u6750\u6599\u9884\u7b9710\u5143，\u4ea7\u54c1B\u6750\u6599\u9884\u7b9720\u5143。"
ANYDOC_CSV_PROJECT_ROWS = "\u9879\u76ee,\u91d1\u989d\n\u4ea7\u54c1A\u6750\u6599,10\n\u4ea7\u54c1B\u6750\u6599,20\n"
QUERY_MATERIAL_ZH = "\u6750\u6599"
PRODUCT_A_LABEL = "\u4ea7\u54c1A"
PRODUCT_B_LABEL = "\u4ea7\u54c1B"
CSV_ROWS_NAME_CITY_REMARK = "\u59d3\u540d,\u57ce\u5e02,\u5907\u6ce8\n\u5f20\u4e09,\u5317\u4eac,\u4e2d\u6587\u5907\u6ce8\n"
EPUB_TITLE_PRODUCT_MANUAL = "\u4ea7\u54c1\u624b\u518c"
EPUB_BODY_OFFLINE_DEPLOY = "\u672c\u624b\u518c\u8bf4\u660e\u79bb\u7ebf\u90e8\u7f72\u6b65\u9aa4。"
ANYDOC_OCR_PAGE_2_OF_3 = "pages 2 (3 pages total)"
ANYDOC_OCR_PAGES_1_3 = "pages 1, 3"

# --- Query analysis / lexical retrieval ---
MEAT = "\u8089\u7c7b"
CLEAR_SOUP = "\u6e05\u6c64"
MEAT_SOUP_CONTIGUOUS = f"{MEAT}{CLEAR_SOUP}"
LEAVE_REQUEST = "\u8bf7\u5047\u6d41\u7a0b"
POLITE_PHRASES = frozenset({"\u9ebb\u70e6", "\u53ef\u4ee5", "\u5e2e\u5fd9", "\u770b\u770b"})
MAKE_TERM = "\u5236\u4f5c"
HOW_TO_MAKE_MEAT_SOUP = f"\u5982\u4f55\u5236\u4f5c{MEAT_SOUP_CONTIGUOUS}"
EIGHT_CHAR_QUERY = "\u7532\u4e59\u4e19\u4e01\u620a\u5df1\u5e9a\u8f9b"
EIGHT_PAIR_TERMS = ("\u7532\u4e59", "\u4e19\u4e01", "\u620a\u5df1", "\u5e9a\u8f9b")
BOUNDED_LOOKUP_TERMS = (EIGHT_CHAR_QUERY, "\u7532\u4e59", "\u4e19\u4e01", "\u620a\u5df1")
DUPLICATE_MEAT_QUESTION = "\u8bf7\u95ee A 123 \u8089\u7c7b\u8089\u7c7b\u662f\u4ec0\u4e48"
NORMALIZED_DUPLICATE_MEAT = "a123\u8089\u7c7b\u8089\u7c7b"
REFRIGERATOR_QUERY = "\u51b0\u7bb1\u578b\u53f7\u4e3adw-2412p30\u7684\u6e29\u5ea6\u6700\u4f4e\u662f-200°\u5417？"
REFRIGERATOR_SEGMENTS = {
    "\u51b0\u7bb1\u578b\u53f7\u4e3a": ["\u51b0\u7bb1", "\u578b\u53f7"],
    "\u7684\u6e29\u5ea6\u6700\u4f4e\u662f": ["\u6e29\u5ea6", "\u6700\u4f4e"],
    "\u5417": ["\u5417"],
}
POLITE_APPLIANCE_QUERY = "\u9ebb\u70e6\u4f60\u53ef\u4ee5\u5e2e\u5fd9\u5e2e\u6211\u770b\u770b DW-2412P30 \u4e0d\u652f\u6301\u8054\u7f51\u7684\u6e29\u5ea6\u8bf4\u660e"
TEMPERATURE_TERM = "\u6e29\u5ea6"
NOT_SUPPORTED = "\u4e0d\u652f\u6301"
POLITE_FLOW_QUERY = "\u8bf7\u5e2e\u6211\u770b\u770b\u7533\u8bf7\u6d41\u7a0b\u4e0eDW-2412P30\u4e0d\u8054\u7f51\u7684\u8bf4\u660e"
APPLICATION_FLOW = "\u7533\u8bf7\u6d41\u7a0b"
NORMALIZED_NO_NET = "dw2412p30\u4e0d\u8054\u7f51"
MIXED_LLM_GPT4_QUERY = "\u5927\u6a21\u578bGPT4\u53d1\u5e03"
LEAVE_REQUEST_POLITE_VARIANTS = (
    LEAVE_REQUEST,
    f"\u8bf7\u5e2e\u6211\u770b\u770b{LEAVE_REQUEST}",
    f"\u9ebb\u70e6\u4f60\u5e2e\u6211\u67e5\u4e00\u4e0b{LEAVE_REQUEST}",
)
MEAT_LONG_STEW_FRAGMENT = "\u8089\u7c7b\u9700\u8981\u8f83\u957f\u65f6\u95f4\u7096\u716e"


def split_meat_soup(_text: str) -> list[str]:
    return [MEAT, CLEAR_SOUP]


def segment_meat_duplicate(_text: str) -> list[str]:
    return [MEAT, MEAT]


def segment_how_to_make_meat_soup(_text: str) -> list[str]:
    return ["\u5982\u4f55", "\u5236\u4f5c", MEAT, CLEAR_SOUP]


def segment_four_pairs(_text: str) -> list[str]:
    return list(EIGHT_PAIR_TERMS)


def segment_large_model_gpt4(_text: str) -> list[str]:
    return ["\u5927\u6a21\u578b", "\u53d1\u5e03"]


def delayed_meat_soup_segmenter(_text: str) -> list[str]:
    return [MEAT, CLEAR_SOUP]


def broken_segmenter(_text: str) -> list[str]:
    raise RuntimeError("tokenizer unavailable")


# --- Retrieval reranking / lexical recall ---
ZHANG_JIE_CHARITY_QUERY = "\u5f20\u6770\u6700\u8fd1\u6709\u4ec0\u4e48\u516c\u76ca\u52a8\u6001"
PLATFORM_HOME = "\u5e73\u53f0\u9996\u9875"
SPORTS_NOISE = "\u8fd9\u662f\u4e0e\u4f53\u80b2\u8d5b\u4e8b\u6709\u5173\u7684\u70ed\u95e8\u5185\u5bb9。"
ZHANG_JIE_CHARITY_ACTION = "\u5f20\u6770\u516c\u76ca\u884c\u52a8"
ZHANG_JIE_CHARITY_BODY = "\u5f20\u6770\u4e3a\u4e61\u6751\u513f\u7ae5\u5efa\u8bbe\u97f3\u4e50\u6559\u5ba4。"
OTHER_SINGER = "\u5176\u4ed6\u6b4c\u624b"
OTHER_ALBUM = "\u53e6\u4e00\u4f4d\u6b4c\u624b\u53d1\u5e03\u4e86\u65b0\u4e13\u8f91。"
DELIVERY_WORKER_QUERY = "\u5982\u4f55\u6539\u5584\u914d\u9001\u52b3\u52a8\u8005\u7684\u4fdd\u969c"
LABOR_RESEARCH = "\u52b3\u52a8\u7814\u7a76"
LABOR_REPORT = "\u62a5\u544a\u8ba8\u8bba\u4e86\u5de5\u4f5c\u65f6\u957f、\u6280\u80fd\u4e0e\u6536\u5165。"
FOOTER_APPENDIX = "\u65e0\u5173\u9644\u5f55"
FOOTER_COPYRIGHT = "\u7f51\u9875\u9875\u811a\u4e0e\u7248\u6743\u4fe1\u606f。"
COOKING_HEADING = "\u70f9\u996a\u8bf4\u660e"
MEAT_STEW_SNIPPET = "\u8089\u7c7b\u9700\u8981\u7096\u716e；\u6e05\u6c64\u53ea\u9700\u77ed\u65f6\u52a0\u70ed。"
MEAT_LONG_COOK = "\u8089\u7c7b\u9700\u8981\u516d\u5341\u5230\u4e00\u767e\u4e8c\u5341\u5206\u949f。"
SOUP_QUICK_HEADING = "\u5feb\u901f\u6e05\u6c64"
SOUP_QUICK_SNIPPET = "\u6e05\u6c64\u53ea\u9700\u8981\u4e94\u5230\u5341\u5206\u949f。"
TECH_TREND_HEADING = "\u6280\u672f\u8d8b\u52bf"
AI_GROWTH_SNIPPET = "AI \u6b63\u5728\u8fc5\u901f\u53d1\u5c55。"
FUTURE_FORECAST = "\u672a\u6765\u9884\u6d4b"
AUTOMATION_2028 = "\u9884\u8ba1 2028 \u5e74\u4f1a\u5b9e\u73b0\u5b8c\u5168\u81ea\u52a8\u5316。"
AI_ROADMAP_HEADING = "AI \u9879\u76ee 2028 \u8def\u7ebf\u56fe"
SCATTERED_MATCH = "\u8fd9\u662f\u4e24\u4e2a\u5206\u6563\u8bcd\u7684\u666e\u901a\u5339\u914d。"
PRODUCT_CODE_HEADING = "\u4ea7\u54c1\u7f16\u53f7"
AI2028_CODE = "\u6b63\u5f0f\u7f16\u53f7\u4e3a AI2028。"
BOUNDED_ANALYSIS_PHRASE = EIGHT_CHAR_QUERY
ZHANG_JIE_ACTIONS_QUERY = "\u5f20\u6770\u6709\u54ea\u4e9b\u516c\u76ca\u884c\u52a8"
DISASTER_RELIEF = "\u8d48\u707e\u6350\u52a9"
DISASTER_DONATION = "\u56e2\u961f\u5411\u53d7\u707e\u5730\u533a\u6350\u8d60\u7269\u8d44。"
LONG_IRRELEVANT_PREFIX = "\u65e0\u5173\u8bf4\u660e\u5f88\u957f。"
MEAT_SOUP_COOK_DETAIL = "\u8089\u7c7b\u9700\u8981\u8f83\u957f\u65f6\u95f4\u7096\u716e，\u6e05\u6c64\u53ea\u9700\u8981\u4e94\u5230\u5341\u5206\u949f。"
INVALID_CITATION_ANSWER = "\u6a21\u578b\u5f15\u7528\u4e86\u4e0d\u5b58\u5728\u7684\u8bc1\u636e [9]"
GENERIC_QUESTION = "\u95ee\u9898"
SELECTED_FACT = "\u5b9e\u9645\u5165\u9009\u7684\u4e8b\u5b9e。"
RELEVANT_EVIDENCE = "\u76f8\u5173\u8bc1\u636e"
DELETED_DOC_HEADING = "\u5220\u9664\u6587\u6863"
DELETED_TOPIC = "\u76ee\u6807\u4e3b\u9898\u6765\u81ea\u5df2\u5220\u9664\u6587\u6863。"
KEPT_DOC_HEADING = "\u4fdd\u7559\u6587\u6863"
KEPT_TOPIC = "\u76ee\u6807\u4e3b\u9898\u6765\u81ea\u4fdd\u7559\u6587\u6863。"
TARGET_TOPIC = "\u76ee\u6807\u4e3b\u9898"
HIDDEN_SNIPPET = "\u9690\u85cf"
VISIBLE_SNIPPET = "\u4fdd\u7559"
DELETE_FAILED_TOPIC = "\u76ee\u6807\u4e3b\u9898\u6765\u81ea\u5220\u9664\u5931\u8d25\u7684\u5927\u6587\u6863。"
HEALTHY_TOPIC = "\u76ee\u6807\u4e3b\u9898\u6765\u81ea\u4ecd\u7136\u53ef\u7528\u7684\u5065\u5eb7\u6587\u6863。"
DELIVERY_POLITE_QUERY = "\u8bf7\u5e2e\u5fd9\u770b\u770b\u914d\u9001\u52b3\u52a8\u8005\u4fdd\u969c"
RIDER_RIGHTS = "\u9a91\u624b\u6743\u76ca"
RIDER_POLICY = "\u5916\u5356\u5458\u7684\u5de5\u65f6\u548c\u793e\u4fdd\u653f\u7b56。"
HELP_NOISE_HEADING = "\u5e2e\u5fd9"
HELP_NOISE_BODY = "\u8bf7\u5e2e\u5fd9\u770b\u770b\u672c\u7ad9\u7684\u8bf4\u660e。"
SEMANTIC_COOKING_BLEND = "\u8089\u7c7b\u9700\u8981\u7096\u716e，\u6e05\u6c64\u9700\u8981\u63a7\u6e29。"

LEXICAL_GREP_ROWS: dict[str, list[dict[str, str]]] = {
    MEAT: [
        {
            "chunk_id": "chunk-meat",
            "heading": "\u7096\u716e\u8089\u7c7b",
            "snippet": MEAT_LONG_COOK,
            "source_id": "article-meat",
        }
    ],
    CLEAR_SOUP: [
        {
            "chunk_id": "chunk-soup",
            "heading": SOUP_QUICK_HEADING,
            "snippet": SOUP_QUICK_SNIPPET,
            "source_id": "article-soup",
        }
    ],
    "ai": [
        {
            "chunk_id": "ai-trend",
            "heading": TECH_TREND_HEADING,
            "snippet": AI_GROWTH_SNIPPET,
            "source_id": "article-ai-2028",
        }
    ],
    "2028": [
        {
            "chunk_id": "automation-year",
            "heading": FUTURE_FORECAST,
            "snippet": AUTOMATION_2028,
            "source_id": "article-ai-2028",
        }
    ],
    "ai2028": [
        {
            "chunk_id": "exact-token",
            "heading": PRODUCT_CODE_HEADING,
            "snippet": AI2028_CODE,
            "source_id": "article-exact",
        }
    ],
}

# --- ZH prompt / citation fixtures (language=\"zh\") ---
ZH_FOUNDING_HEADING = "\u521b\u7acb"
ZH_FOUNDING_CONTENT = "Acme \u7531\u5f20\u4e09\u521b\u7acb。\u8fd9\u662f\u7528\u4e8e\u5f15\u7528\u9884\u89c8\u7684\u8865\u5145\u6b63\u6587。"
ZH_WHO_FOUNDED = "\u8c01\u521b\u7acb\u4e86 Acme？"
ZH_EVENT_TITLE = "Acme \u5ba3\u5e03\u521b\u7acb"
ZH_EVENT_SUMMARY = "\u5f20\u4e09\u5b8c\u6210\u4e86 Acme \u7684\u521b\u7acb。"
ZH_EVENT_CONTENT = "\u5f20\u4e09\u5b8c\u6210\u516c\u53f8\u6ce8\u518c，\u5e76\u6b63\u5f0f\u5ba3\u5e03 Acme \u6210\u7acb。"
ZH_EVENT_CATEGORY = "\u516c\u53f8\u4e8b\u4ef6"
ZH_EVENT_B = "B \u4e8b\u4ef6"
ZH_AGENT_NAME = "\u5c0f\u8dc3"
ZH_STRICT_PROMPT = "\u4fdd\u6301\u4e25\u8c28。"
ZH_ASK_NAME = "\u4f60\u53eb\u4ec0\u4e48？"
ZH_NAME_IN_SYSTEM = "\u4f60\u7684\u540d\u5b57\u662f「\u5c0f\u8dc3」"
LEGACY_SAG_SYSTEM_PREFIX = "\u4f60\u662f sag"
