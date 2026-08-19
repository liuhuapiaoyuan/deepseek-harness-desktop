# 巨量千川 API 接口清单

整理自官方文档 [千川 MCP 工具列表](https://open.oceanengine.com/labels/12/docs/1847297003631945?origin=left_nav)，覆盖巨量千川 Marketing API 当前开放的全部接口（含授权、代理商、资金等共用能力）。

- **来源**：巨量引擎商业开放平台 · 巨量千川
- **整理日期**：2026-08-15
- **接口总数**：220
- **调用 Host**：`https://api.oceanengine.com`
- **文档站点**：<https://open.oceanengine.com/labels/12/docs/1847297003631945>

每个接口给出：工具名（MCP / SDK 常用标识）、描述、接口 Path、官方文档链接。

## 目录

- [授权认证](#授权认证)（3）
- [用户与授权账号](#用户与授权账号)（1）
- [广告主账户（通用）](#广告主账户（通用）)（3）
- [代理商与工作台](#代理商与工作台)（9）
- [通用素材上传](#通用素材上传)（5）
- [通用定向与工具](#通用定向与工具)（15）
- [千川账户](#千川账户)（4）
- [千川财务](#千川财务)（2）
- [广告组](#广告组)（4）
- [标准推广计划](#标准推广计划)（27）
- [全域推广](#全域推广)（26）
- [随心推](#随心推)（27）
- [千川素材](#千川素材)（12）
- [人群与定向](#人群与定向)（10）
- [商品 / 店铺 / 品牌](#商品--店铺--品牌)（4）
- [直播大屏](#直播大屏)（6）
- [数据报表](#数据报表)（19）
- [千川工具](#千川工具)（10）
- [资金转账与充值（v3）](#资金转账与充值（v3）)（12）
- [评论与屏蔽](#评论与屏蔽)（13）
- [安全积分](#安全积分)（3）
- [消息订阅](#消息订阅)（3）
- [素材预审](#素材预审)（2）

---

## 授权认证

OAuth2 获取 / 刷新 Access Token，以及拉取已授权账号列表。调用其余接口前必须先完成授权。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 1 | `oauth2_access_token` | Access-Token是调用授权关系接口的调用凭证，用于服务端对API请求鉴权。所有接口均通过请求参数中传递的Access_Token来进行身份认证和鉴权。 | `/open_api/oauth2/access_token/` | [文档](https://open.oceanengine.com/labels/12/docs/1697468230144003) |
| 2 | `oauth2_advertiser_get` | 此接口用于获取已经授权的账号列表，账号包含了店铺、代理商、组织等角色；一次授权多个账号，共用一个Access Token; 一个Access Token可用于操作授权的多个账号。 | `/open_api/oauth2/advertiser/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467748096067) |
| 3 | `oauth2_refresh_token` | Refresh_Token在有效期内，可以通过接口刷新Access_Token，刷新会同时获得新的AccessToken及RefreshToken并更新效期时间（不会影响已有授权关系），同时原Token也会失效，再次刷新需要使用本次刷新获取的新的RefreshToken。Refresh_Token、Access_Token、auth_code失效后，只能通过重新申请授权获取，建议在调用Token相关接口时避免并发请求。 | `/open_api/oauth2/refresh_token/` | [文档](https://open.oceanengine.com/labels/12/docs/1697468248190020) |

## 用户与授权账号

按 Access Token 查询授权 User 信息，便于区分多账号授权关系。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 4 | `user_info_v2` | API授权是以User为纬度的，Access Token记录了授权User信息；通过此接口可以获取每一个Access Token对应的User信息，方便开发者区分以及管理对应授权关系。 | `/open_api/2/user/info/` | [文档](https://open.oceanengine.com/labels/12/docs/1806175583735835) |

## 广告主账户（通用）

巨量引擎通用广告主信息与资金流水，千川账号也可复用。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 5 | `advertiser_fund_transaction_get_v2` | 获取广告主或代理商账户流水明细信息 | `/open_api/2/advertiser/fund/transaction/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1780627317170250) |
| 6 | `advertiser_info_v2` | 获取广告主账户详细信息。 | `/open_api/2/advertiser/info/` | [文档](https://open.oceanengine.com/labels/12/docs/1697468139129870) |
| 7 | `advertiser_public_info_v2` | 获取广告主账户基础信息，无需申请权限。 | `/open_api/2/advertiser/public_info/` | [文档](https://open.oceanengine.com/labels/12/docs/1697468127552590) |

## 代理商与工作台

代理商账户、下属广告主、充值校验/提交、消耗报表，以及工作台可操作资产。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 8 | `agent_adv_cost_report_list_query_v2` | 代理商消耗报表查询，对应方舟平台侧「商务-流水查询-消耗报表」数据 | `/open_api/2/agent/adv/cost_report/list/query/` | [文档](https://open.oceanengine.com/labels/12/docs/1784978302450756) |
| 9 | `agent_adv_recharge_recharge_record_v2` | 代理商充值记录查询，相关功能与代理商平台的「商务-充值记录-账户充值记录」模块对齐。 | `/open_api/2/agent/adv/recharge/recharge_record/` | [文档](https://open.oceanengine.com/labels/12/docs/1836524891344154) |
| 10 | `agent_advertiser_select_v2` | 获取代理商下的广告主ID列表。当请求数据量超过10000时，请使用cursor+count的分页方式请求数据。 | `/open_api/2/agent/advertiser/select/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467832592392) |
| 11 | `agent_advertiser_info_query_v2` | 广告主账户信息查询，包括：基础信息、自运营报备标签等。 | `/open_api/2/agent/advertiser_info/query/` | [文档](https://open.oceanengine.com/labels/12/docs/1809915753481348) |
| 12 | `agent_charge_verify_v2` | 校验能否充值接口，校验不通过接口会报错并返回原因；校验通过接口返回可用于充值的合同。 | `/open_api/2/agent/charge/verify/` | [文档](https://open.oceanengine.com/labels/12/docs/1832711149796937) |
| 13 | `agent_credit_charge_submit_v2` | 充值接口分为三步, 包含校验能否充值接口、提交授信充值接口、查询充值结果接口，本接口为第二步；提交之前需要校验能否充值，提交之后，通过轮训查询充值结果 | `/open_api/2/agent/credit_charge/submit/` | [文档](https://open.oceanengine.com/labels/12/docs/1832711102253065) |
| 14 | `agent_info_v2` | 获取代理商信息。 | `/open_api/2/agent/info/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467936570371) |
| 15 | `agent_prepay_charge_generate_remittance_code_v2` | 代理商进行预付充值生成汇款码记录，并透传汇款码信息给用户 | `/open_api/2/agent/prepay_charge/generate_remittance_code/` | [文档](https://open.oceanengine.com/labels/12/docs/1834443695913476) |
| 16 | `customer_center_advertiser_list_v2` | 获取当前巨量引擎工作台下可操作的资产账户列表（广告主/企业号），支持按账户名称、账户类型分页查询；返回指定工作台（cc_account_id）下拥有操作权限的全部资产账户，受授权 access_token 权限控制。 | `/open_api/2/customer_center/advertiser/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1796368918556803) |

## 通用素材上传

广告图片 / 视频 / 音频上传与图文塑造（open_api/2 通用能力）。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 17 | `carousel_create_v2` | 利用图片和音频塑造图文，图文包含多张图片和一段背景音乐，支持自动轮播图片。需先获取图片/音频id，再塑造图文获取图文mid。 | `/open_api/2/carousel/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1828282864020170) |
| 18 | `file_audio_ad_v2` | 通过此接口，用户可以上传和广告相关的音频图片，例如图文中的音频。 | `/open_api/2/file/audio/ad/` | [文档](https://open.oceanengine.com/labels/12/docs/1828283066050826) |
| 19 | `file_image_ad_v2` | 通过此接口，用户可以上传和广告相关的素材图片，例如创意素材。 | `/open_api/2/file/image/ad/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466652499972) |
| 20 | `file_video_ad_v2` | 通过此接口，用户可以上传和广告相关的素材视频 | `/open_api/2/file/video/ad/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466676592651) |
| 21 | `file_video_agent_get_v2` | 代理商获取视频素材。 | `/open_api/2/file/video/agent/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1827446107102592) |

## 通用定向与工具

行业、行政区域、抖音达人/类目、兴趣行为定向、动态词包等创编辅助接口。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 22 | `tools_admin_info_v2` | 本接口需要与【查询国家/区域信息】接口搭配使用，通过该接口先拿到查询国家/区域的行政编码code，传入到本接口的请求参数codes中，查询国家/区域下具体的省份等行政区域信息。 | `/open_api/2/tools/admin/info/` | [文档](https://open.oceanengine.com/labels/12/docs/1816770040511488) |
| 23 | `tools_aweme_author_info_get_v2` | 用于查询抖音号id对应的抖音达人信息。当计划中设置抖音达人账号时，可以根据其抖音账号id，查询对应的抖音达人信息。 | `/open_api/2/tools/aweme_author_info/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754604074361856) |
| 24 | `tools_aweme_category_top_author_get_v2` | 该接口用于解决 创建计划时，设置抖音达人定向需要的相关id值，接口将返回抖音类目下的推荐达人，根据类目id查询抖音推荐达人，抖音类目id可以通过【查询抖音类目列表】接口获取 | `/open_api/2/tools/aweme_category_top_author/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466881912835) |
| 25 | `tools_aweme_info_search_v2` | 用于查询绑定的抖音号信息，可获取抖音账户和类目相关信息。 | `/open_api/2/tools/aweme_info_search/` | [文档](https://open.oceanengine.com/labels/12/docs/1754603678777351) |
| 26 | `tools_aweme_multi_level_category_get_v2` | 该接口用于解决 创建计划时，设置抖音达人定向需要的相关id值，接口将返回抖音类目id值 | `/open_api/2/tools/aweme_multi_level_category/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466893806595) |
| 27 | `tools_aweme_similar_author_search_v2` | 用于查询绑定的抖音号信息，可获取类似抖音作者的相关信息。 | `/open_api/2/tools/aweme_similar_author_search/` | [文档](https://open.oceanengine.com/labels/12/docs/1754603569552391) |
| 28 | `tools_country_info_v2` | 本接口支持查询国家/区域的code信息，需要与【获取行政信息】接口搭配使用。 | `/open_api/2/tools/country/info/` | [文档](https://open.oceanengine.com/labels/12/docs/1816770002957402) |
| 29 | `tools_creative_word_select_v2` | 用于创意标题时的动态词包，本接口可以查询已有创意词词包id，目前仅支持查询词包，不支持创建新词包 | `/open_api/2/tools/creative_word/select/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466866336772) |
| 30 | `tools_industry_get_v2` | 获取行业列表，通过接口可以获取到一级行业、二级行业、三级行业列表，其中代理商创建广告主时使用的是二级行业，而在创建创意填写创意分类时使用的是三级行业，请注意区分。 | `/open_api/2/tools/industry/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697640099656704) |
| 31 | `tools_interest_action_action_category_v2` | 行为兴趣定向行为类目查询。 | `/open_api/2/tools/interest_action/action/category/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466903390219) |
| 32 | `tools_interest_action_action_keyword_v2` | 行为兴趣定向行为关键词查询 | `/open_api/2/tools/interest_action/action/keyword/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466916182083) |
| 33 | `tools_interest_action_id2word_v2` | 用于将兴趣行为类目关键词id转换为对应的词。 | `/open_api/2/tools/interest_action/id2word/` | [文档](https://open.oceanengine.com/labels/12/docs/1754604787816462) |
| 34 | `tools_interest_action_interest_category_v2` | 行为兴趣定向行为类目查询。 | `/open_api/2/tools/interest_action/interest/category/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466937486339) |
| 35 | `tools_interest_action_interest_keyword_v2` | 兴趣关键词查询 | `/open_api/2/tools/interest_action/interest/keyword/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466948442116) |
| 36 | `tools_interest_action_keyword_suggest_v2` | 用于获取行为兴趣推荐关键词。 | `/open_api/2/tools/interest_action/keyword/suggest/` | [文档](https://open.oceanengine.com/labels/12/docs/1754604887592974) |

## 千川账户

千川账户类型、日预算、账户余额。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 37 | `qianchuan_account_balance_get_v1` | 获取账户余额，包含通用，竞价，品牌余额 | `/open_api/v1.0/qianchuan/account/balance/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1783322092364800) |
| 38 | `qianchuan_account_budget_get_v1` | 获取账户日预算 | `/open_api/v1.0/qianchuan/account/budget/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1777635660375047) |
| 39 | `qianchuan_account_budget_update_v1` | 更新账户日预算，一天最多修改20次。 | `/open_api/v1.0/qianchuan/account/budget/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1777637543919619) |
| 40 | `qianchuan_advertiser_type_get_v1` | 用于获取千川账户类型。 | `/open_api/v1.0/qianchuan/advertiser/type/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754620816918532) |

## 千川财务

千川钱包余额与财务流水。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 41 | `qianchuan_finance_detail_get_v1` | 获取财务流水信息，支持千川广告主/代理商账户。 | `/open_api/v1.0/qianchuan/finance/detail/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1725977659075599) |
| 42 | `qianchuan_finance_wallet_get_v1` | 获取千川广告账户钱包内余额信息，包括总余额、赠款余额、通用余额、品牌余额等各类余额详情。 | `/open_api/v1.0/qianchuan/finance/wallet/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1725977604633615) |

## 广告组

标准推广广告组的创建、修改、列表与批量启停。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 43 | `qianchuan_batch_campaign_status_update_v1` | 此接口用于更新当前千川广告账户下的广告组的状态。本接口为批量更新接口，调用结果针对单个广告组存在部分成功部分失败场景。 | `/open_api/v1.0/qianchuan/batch_campaign_status/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1701977980722254) |
| 44 | `qianchuan_campaign_create_v1` | 此接口用于创建千川广告账户下的广告组。一个广告组最多容纳500条广告 | `/open_api/v1.0/qianchuan/campaign/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1702148188293135) |
| 45 | `qianchuan_campaign_update_v1` | 此接口用于修改千川广告账户下的广告组。注：每天至多修改20次 | `/open_api/v1.0/qianchuan/campaign/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1702727784525832) |
| 46 | `qianchuan_campaign_list_get_v1` | 本接口用于获取账户下的广告组列表。 | `/open_api/v1.0/qianchuan/campaign_list/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1702055567088643) |

## 标准推广计划

通投/搜索等标准推广计划的创建、更新、素材、关键词、投放时间与建议出价。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 47 | `qianchuan_ad_bid_update_v1` | 用于更新广告计划的出价bid，一次可以处理10个计划 | `/open_api/v1.0/qianchuan/ad/bid/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467222614023) |
| 48 | `qianchuan_ad_budget_update_v1` | 通过此接口用于更新广告计划的预算，一次可以处理10个计划 | `/open_api/v1.0/qianchuan/ad/budget/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467207831565) |
| 49 | `qianchuan_ad_compensate_status_get_v1` | 获取计划成本保障状态 | `/open_api/v1.0/qianchuan/ad/compensate_status/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1778157489597440) |
| 50 | `qianchuan_ad_create_v1` | 推直播间-日常销售-通投-托管链路的广告计划创建 | `/open_api/v1.0/qianchuan/ad/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1800910118193236) |
| 51 | `qianchuan_ad_detail_get_v1` | 用于获取千川广告账户下创建的单个计划的规则信息（含创意生成规则），以及计划下的创意。注意：程序化创意在通过审核后才可以获取到。 | `/open_api/v1.0/qianchuan/ad/detail/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467544882191) |
| 52 | `qianchuan_ad_get_v1` | 用于获取千川广告账户下创建的计划列表（不含创意部分）。默认可以拉取全部计划详情，可以通过过滤拉取部分计划。 | `/open_api/v1.0/qianchuan/ad/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467558690816) |
| 53 | `qianchuan_ad_keywords_get_v1` | 用于获取搜索广告计划的搜索关键词列表。 | `/open_api/v1.0/qianchuan/ad/keywords/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1727447830172686) |
| 54 | `qianchuan_ad_learing_status_get_v1` | 获取计划学习期状态 | `/open_api/v1.0/qianchuan/ad/learing_status/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1778158222500876) |
| 55 | `qianchuan_ad_material_delete_v1` | 支持删除广告计划下素材，无需通过计划更新接口删除创意 | `/open_api/v1.0/qianchuan/ad/material/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1803706707580163) |
| 56 | `qianchuan_ad_material_get_v1` | 获取计划下的素材信息，包括素材的元信息，审核状态，关联创意ID，派生信息，是否删除等。 | `/open_api/v1.0/qianchuan/ad/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1803705421766656) |
| 57 | `qianchuan_ad_material_suggestion_v1` | 获取计划下素材审核建议。 | `/open_api/v1.0/qianchuan/ad/material/suggestion/` | [文档](https://open.oceanengine.com/labels/12/docs/1816413016616091) |
| 58 | `qianchuan_ad_pivativewords_get_v1` | 获取计划的否定词列表，包括短语否词和精确否词。 | `/open_api/v1.0/qianchuan/ad/pivativewords/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1727448194054157) |
| 59 | `qianchuan_ad_quota_get_v1` | 用于获取对应广告主的在投计划配额的相关信息。 | `/open_api/v1.0/qianchuan/ad/quota/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1731182713398283) |
| 60 | `qianchuan_ad_recommend_keywords_get_v1` | 获取巨量千川广告账户下，系统推荐的搜索关键词，以用于创编搜索广告。 | `/open_api/v1.0/qianchuan/ad/recommend_keywords/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1730711298227214) |
| 61 | `qianchuan_ad_region_update_v1` | 批量更新计划定向地域，已关联定向包的计划和托管计划不支持修改地域 | `/open_api/v1.0/qianchuan/ad/region/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1773552365940748) |
| 62 | `qianchuan_ad_reject_reason_v1` | 通过此接口用于获取广告计划纬度的审核意见（注：若计划在审核中或重审中，则不会返回数据）。 | `/open_api/v1.0/qianchuan/ad/reject_reason/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467603007503) |
| 63 | `qianchuan_ad_schedule_date_update_v1` | 批量更新标准推广/全域推广计划投放时间，但不支持投放时间类型为固定时长的直播标准推广计划 | `/open_api/v1.0/qianchuan/ad/schedule_date/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1773540438904960) |
| 64 | `qianchuan_ad_schedule_fixed_range_update_v1` | 批量更新计划固定时长，仅支持marketing_goal=LIVE_PROM_GOODS&live_schedule_type=SCHEDULE_TIME_FIXEDRANGE计划支持 | `/open_api/v1.0/qianchuan/ad/schedule_fixed_range/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1773552277846088) |
| 65 | `qianchuan_ad_schedule_time_update_v1` | 批量更新计划投放时段，对于live_schedule_type=SCHEDULE_TIME_FIXEDRANGE的计划不支持 | `/open_api/v1.0/qianchuan/ad/schedule_time/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1773552100234252) |
| 66 | `qianchuan_ad_status_update_v1` | 通过此接口可对计划做启用/暂停/删除操作，一次可以处理10个计划 | `/open_api/v1.0/qianchuan/ad/status/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467174900748) |
| 67 | `qianchuan_ad_update_v1` | 更新千川广告计划，包括投放规则、定向规则、创意（自定义创意/程序化创意） | `/open_api/v1.0/qianchuan/ad/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1800911698711616) |
| 68 | `qianchuan_estimate_effect_v1` | 推直播间-日常销售-通投-托管-放量投放场景获取预估效果 | `/open_api/v1.0/qianchuan/estimate/effect/` | [文档](https://open.oceanengine.com/labels/12/docs/1770010949341327) |
| 69 | `qianchuan_lq_ad_get_v1` | 用于获取千川广告账户下的低效计划列表。低效计划一定是在投计划；关停或删除后，将不再是低效计划。 | `/open_api/v1.0/qianchuan/lq_ad/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1725457239476224) |
| 70 | `qianchuan_roi_goal_update_v1` | 此接口用于批量更新广告计划的支付ROI目标 | `/open_api/v1.0/qianchuan/roi/goal/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1730170501456973) |
| 71 | `qianchuan_suggest_budget_v1` | 推直播间-日常销售-通投-托管-放量投放场景获取建议预算 | `/open_api/v1.0/qianchuan/suggest/budget/` | [文档](https://open.oceanengine.com/labels/12/docs/1770008006444036) |
| 72 | `qianchuan_suggest_roi_goal_v1` | 用于获取系统建议的支付ROI目标的最大值。 | `/open_api/v1.0/qianchuan/suggest/roi/goal/` | [文档](https://open.oceanengine.com/labels/12/docs/1730170307692548) |
| 73 | `qianchuan_suggest_bid_v1` | 用于获取非ROI目标建议出价。 | `/open_api/v1.0/qianchuan/suggest_bid/` | [文档](https://open.oceanengine.com/labels/12/docs/1761144594567183) |

## 全域推广

商品/直播全域计划创编、素材与商品、调控任务、授权与建议预算。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 74 | `qianchuan_uni_aweme_ad_create_v1` | 新建全域推广计划 | `/open_api/v1.0/qianchuan/uni_aweme/ad/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1804360384937988) |
| 75 | `qianchuan_uni_aweme_ad_update_v1` | 编辑全域推广计划，该接口为全量更新，需要传入全部参数 | `/open_api/v1.0/qianchuan/uni_aweme/ad/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1804361214022656) |
| 76 | `qianchuan_uni_aweme_authorized_get_v1` | 获取全域推广抖音号列表，支持创编页面和申请授权页面两种场景 | `/open_api/v1.0/qianchuan/uni_aweme/authorized/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1771196800070656) |
| 77 | `qianchuan_uni_aweme_suggest_budget_v1` | 获取全域放量投放计划的建议预算。 | `/open_api/v1.0/qianchuan/uni_aweme/suggest/budget/` | [文档](https://open.oceanengine.com/labels/12/docs/1828257556490251) |
| 78 | `qianchuan_uni_promotion_ad_budget_update_v1` | 该接口用于更新全域计划的预算，支持批量更新，单次最多支持10个计划。请求消息类型为application/json，部分字段需要通过【获取Access token】【获取全域建议预算】等接口获取相关值。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/budget/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1841395352172800) |
| 79 | `qianchuan_uni_promotion_ad_control_task_create_v1` | 创建调控任务，当前仅支持商品全域 | `/open_api/v1.0/qianchuan/uni_promotion/ad/control_task/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1825827435645963) |
| 80 | `qianchuan_uni_promotion_ad_control_task_list_v1` | 获取调控任务列表。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/control_task/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1824940765838411) |
| 81 | `qianchuan_uni_promotion_ad_control_task_status_update_v1` | 修改任务调控状态。请求需携带授权access_token，请求消息类型为application/json。请求参数包含千川广告账户ID、调控任务ID（一次最多10个）和修改调控状态选项。应答包含返回码、返回信息、更新成功的任务id、更新失败的任务id及原因和请求日志id。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/control_task/status/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1825827367287017) |
| 82 | `qianchuan_uni_promotion_ad_detail_v1` | 获取全域推广计划详情。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/detail/` | [文档](https://open.oceanengine.com/labels/12/docs/1804362305657868) |
| 83 | `qianchuan_uni_promotion_ad_material_add_v1` | 添加全域推广计划下素材 | `/open_api/v1.0/qianchuan/uni_promotion/ad/material/add/` | [文档](https://open.oceanengine.com/labels/12/docs/1835232814536707) |
| 84 | `qianchuan_uni_promotion_ad_material_delete_v1` | 删除全域推广计划下创意 | `/open_api/v1.0/qianchuan/uni_promotion/ad/material/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1804363891396633) |
| 85 | `qianchuan_uni_promotion_ad_material_get_v1` | 获取全域推广计划下创意。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1804363488115850) |
| 86 | `qianchuan_uni_promotion_ad_name_update_v1` | Header字段：Access - Token为必填string类型，是授权access_token，可通过【获取Access token】接口获取；Content - Type为必填string类型，请求消息类型允许值: application/json。请求参数：包括advertiser_id、ad_id、name。应答字段：包括code、message、data、request_id。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/name/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1841393870503040) |
| 87 | `qianchuan_uni_promotion_ad_product_delete_v1` | 支持删除商品全域计划下商品。删除商品后将清空商品创意内容，可能引起计划整体成本波动及预估ROI变更，影响投放效果及保障状态，建议谨慎操作，每次最多删除10个商品。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/product/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1831614660975370) |
| 88 | `qianchuan_uni_promotion_ad_product_get_v1` | 获取全域计划下商品列表。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/product/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1832185836349447) |
| 89 | `qianchuan_uni_promotion_ad_roi2_goal_update_v1` | 支持更新商品&直播全域推广控成本计划支付ROI目标。注意：仅支持优化目标为“整体支付roi”的计划，不支持“净成交支付roi”。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/roi2_goal/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1841394087572811) |
| 90 | `qianchuan_uni_promotion_ad_schedule_date_update_v1` | 更新商品&直播全域推广计划投放时间 | `/open_api/v1.0/qianchuan/uni_promotion/ad/schedule_date/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1841394454066176) |
| 91 | `qianchuan_uni_promotion_ad_status_update_v1` | 更改全域推广计划状态 | `/open_api/v1.0/qianchuan/uni_promotion/ad/status/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1804364027501580) |
| 92 | `qianchuan_uni_promotion_ad_suggestion_v1` | 获取全域计划审核建议。 | `/open_api/v1.0/qianchuan/uni_promotion/ad/suggestion/` | [文档](https://open.oceanengine.com/labels/12/docs/1832628101966183) |
| 93 | `qianchuan_uni_promotion_auth_init_v1` | 全域授权初始化接口，用以解决部分在拉取达人/机构广告主可投的商品列表时返回商品不可投case（当前账户无使用该抖音号投放所选商品的全域推广权限）。每个ADV在10分钟内仅可调用一次，请控制请求频率，若滥用将限制接口调用。 | `/open_api/v1.0/qianchuan/uni_promotion/auth/init/` | [文档](https://open.oceanengine.com/labels/12/docs/1840937462771724) |
| 94 | `qianchuan_uni_promotion_authorizable_shop_list_v1` | 获取商品全域可授权店铺列表 | `/open_api/v1.0/qianchuan/uni_promotion/authorizable_shop/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1844495918167047) |
| 95 | `qianchuan_uni_promotion_authorization_apply_v1` | 广告主申请全域推广授权 | `/open_api/v1.0/qianchuan/uni_promotion/authorization/apply/` | [文档](https://open.oceanengine.com/labels/12/docs/1844496211119108) |
| 96 | `qianchuan_uni_promotion_block_material_get_v1` | 获取全域可排除抖音视频/图文列表。 | `/open_api/v1.0/qianchuan/uni_promotion/block_material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1825215820766292) |
| 97 | `qianchuan_uni_promotion_list_v1` | 当订阅的广告账户下存在广告修改记录时，会下发消息通知，通知范围仅限「巨量千川」账户下的广告仅在操作日志中的变更。 | `/open_api/v1.0/qianchuan/uni_promotion/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1848859765931272) |
| 98 | `qianchuan_uni_promotion_product_aweme_get_v1` | 全域达人/机构获取可选商品列表，for 千川pc/随心推商品全域。 | `/open_api/v1.0/qianchuan/uni_promotion/product/aweme/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1825216033296576) |
| 99 | `qianchuan_uni_promotion_product_get_v1` | 全域商家可选商品列表，for 千川PC&随心推商品全域。 | `/open_api/v1.0/qianchuan/uni_promotion/product/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1825216221095947) |

## 随心推

小店随心推标准订单与商品全域订单的创建、续费、报表与建议出价。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 100 | `qianchuan_aweme_authorized_get_v1` | 获取千川账户下可投广抖音号，对齐千川PC创编链路的抖音号选择列表。注意：使用抖音号用来创建广告投放时，在原有的“抖音号带货状态”校验下会新增如下校验：1、对于短视频投放，会额外校验抖音号是否具有“短视频带货权限”；2、对于直播投放，会额外校验抖音号是否具有“直播带货权限”以及“抖音号是否有全域推广计划投放”。 | `/open_api/v1.0/qianchuan/aweme/authorized/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467726080011) |
| 101 | `qianchuan_aweme_estimate_profit_v1` | 用于获取随心推投放效果预估（对于短视频预估播放量，对于直播预估观众数）。 | `/open_api/v1.0/qianchuan/aweme/estimate_profit/` | [文档](https://open.oceanengine.com/labels/12/docs/1757415052106760) |
| 102 | `qianchuan_aweme_interest_action_interest_keyword_v1` | 用于获取随心推创编链路上使用的兴趣标签。 | `/open_api/v1.0/qianchuan/aweme/interest_action/interest/keyword/` | [文档](https://open.oceanengine.com/labels/12/docs/1754616248472640) |
| 103 | `qianchuan_aweme_order_budget_add_v1` | 可以使用该接口进行投放中订单的续费和续期操作 | `/open_api/v1.0/qianchuan/aweme/order/budget/add/` | [文档](https://open.oceanengine.com/labels/12/docs/1779620857806983) |
| 104 | `qianchuan_aweme_order_create_v1` | 创建小店随心推订单 | `/open_api/v1.0/qianchuan/aweme/order/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1754615436970060) |
| 105 | `qianchuan_aweme_order_detail_get_v1` | 用于获取小店随心推订单详情。 | `/open_api/v1.0/qianchuan/aweme/order/detail/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754615684361224) |
| 106 | `qianchuan_aweme_order_get_v1` | 用于获取小店随心推订单列表。 | `/open_api/v1.0/qianchuan/aweme/order/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754615684532301) |
| 107 | `qianchuan_aweme_order_quota_get_v1` | 用于查询小店随心推使用中订单配额信息。 | `/open_api/v1.0/qianchuan/aweme/order/quota/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1758439025795076) |
| 108 | `qianchuan_aweme_order_suggest_delivery_time_get_v1` | 在追加随心推订单预算时，支持该订单的获取建议投放时长 | `/open_api/v1.0/qianchuan/aweme/order/suggest/delivery_time/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1779621018526732) |
| 109 | `qianchuan_aweme_order_terminate_v1` | 该接口用于终止小店随心推标准&全域订单，终止成功后将会返回当前广告主终止订单配额信息 | `/open_api/v1.0/qianchuan/aweme/order/terminate/` | [文档](https://open.oceanengine.com/labels/12/docs/1754615576540172) |
| 110 | `qianchuan_aweme_product_available_get_v1` | 用于获取达人账户下可投商品列表接口，仅支持达人广告主。 | `/open_api/v1.0/qianchuan/aweme/product/available/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754623806862336) |
| 111 | `qianchuan_aweme_report_order_get_v1` | 用于获取小店随心推投放订单数据报表，不支持获取PC广告投放数据。 | `/open_api/v1.0/qianchuan/aweme/report/order/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754616243989519) |
| 112 | `qianchuan_aweme_suggest_roi_goal_v1` | 用于获取随心推ROI建议出价。 | `/open_api/v1.0/qianchuan/aweme/suggest/roi/goal/` | [文档](https://open.oceanengine.com/labels/12/docs/1757415442277379) |
| 113 | `qianchuan_aweme_suggest_bid_v1` | 用于获取随心推短视频建议出价。 | `/open_api/v1.0/qianchuan/aweme/suggest_bid/` | [文档](https://open.oceanengine.com/labels/12/docs/1757415284062219) |
| 114 | `qianchuan_aweme_uni_promotion_ad_material_get_v1` | 获取随心推全域订单下素材列表，当前仅支持商品全域 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/ad/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1844129152007108) |
| 115 | `qianchuan_aweme_uni_promotion_estimate_effect_v1` | 获取随心推商品全域投放效果预估。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/estimate/effect/` | [文档](https://open.oceanengine.com/labels/12/docs/1834804152700935) |
| 116 | `qianchuan_aweme_uni_promotion_order_budget_add_v1` | 追加随心推商品全域订单预算 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/budget/add/` | [文档](https://open.oceanengine.com/labels/12/docs/1836629305445384) |
| 117 | `qianchuan_aweme_uni_promotion_order_create_v1` | 创建随心推全域订单，当前仅支持「商品全域」 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1834781332397449) |
| 118 | `qianchuan_aweme_uni_promotion_order_detail_v1` | 获取随心推全域订单详情，当前仅支持获取「商品全域订单」。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/detail/` | [文档](https://open.oceanengine.com/labels/12/docs/1834798638887948) |
| 119 | `qianchuan_aweme_uni_promotion_order_get_v1` | 用于获取千川广告账户下创建的随心推商品全域订单列表，默认可以拉取全部订单，支持过滤拉取部分订单。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1834797699331148) |
| 120 | `qianchuan_aweme_uni_promotion_order_report_get_v1` | 获取随心推全域订单数据，当前仅支持获取商品全域订单 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/report/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1844129628513816) |
| 121 | `qianchuan_aweme_uni_promotion_order_suggest_delivery_time_get_v1` | 获取随心推商品全域订单续费建议延长时长。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/order/suggest/delivery_time/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1836628495717452) |
| 122 | `qianchuan_aweme_uni_promotion_report_v1` | 获取随心推全域账户数据，当前仅支持「商品全域」。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/report/` | [文档](https://open.oceanengine.com/labels/12/docs/1834802422645760) |
| 123 | `qianchuan_aweme_uni_promotion_suggest_v1` | 获取随心推全域投放建议。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/suggest/` | [文档](https://open.oceanengine.com/labels/12/docs/1834803969912960) |
| 124 | `qianchuan_aweme_uni_promotion_suggest_roi_v1` | 获取随心推全域手动出价计划建议ROI。 | `/open_api/v1.0/qianchuan/aweme/uni_promotion/suggest/roi/` | [文档](https://open.oceanengine.com/labels/12/docs/1834804305062915) |
| 125 | `qianchuan_aweme_video_get_v1` | 用于获取小店可投视频列表。 | `/open_api/v1.0/qianchuan/aweme/video/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754616254611535) |
| 126 | `qianchuan_aweme_auth_list_get_v1` | 获取千川账户下抖音号授权列表，对齐千川PC抖音号授权管理模块。 | `/open_api/v1.0/qianchuan/aweme_auth_list/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1804287262648346) |

## 千川素材

千川素材库图片/视频/图文查询、删除、低效/首发素材识别，以及素材关联计划。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 127 | `qianchuan_carousel_aweme_get_v1` | 通过商品id获取抖音号下已有的图文素材，当前仅短视频带货支持，必须传商品id | `/open_api/v1.0/qianchuan/carousel/aweme/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1778159412906125) |
| 128 | `qianchuan_carousel_get_v1` | 获取千川素材库图文 | `/open_api/v1.0/qianchuan/carousel/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1778159308092424) |
| 129 | `qianchuan_file_image_delete_v1` | 通过此接口，用户可以批量删除广告主下创意素材库的图片。 | `/open_api/v1.0/qianchuan/file/image/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1763394443752520) |
| 130 | `qianchuan_file_video_aweme_get_v1` | 获取抖音号下的视频素材，支持传入商品id，过滤拉取包含待推广商品的视频 | `/open_api/v1.0/qianchuan/file/video/aweme/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466774382599) |
| 131 | `qianchuan_file_video_delete_v1` | 通过此接口，用户可以对素材视频进行批量删除。当素材删除失败时，会展示在video_id列表，不在此列表内的素材表示删除成功！ | `/open_api/v1.0/qianchuan/file/video/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1763394567366656) |
| 132 | `qianchuan_file_video_efficiency_get_v1` | 支持查询素材是否是低效素材，传入素材ID列表，返回低效素材列表。 | `/open_api/v1.0/qianchuan/file/video/efficiency/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754607188087808) |
| 133 | `qianchuan_file_video_original_get_v1` | 支持查询素材是否是首发素材，传入素材ID列表，返回首发素材列表。 | `/open_api/v1.0/qianchuan/file/video/original/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754607275560015) |
| 134 | `qianchuan_image_get_v1` | 用于获取千川素材库图片。 | `/open_api/v1.0/qianchuan/image/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1739304248623182) |
| 135 | `qianchuan_material_ad_get_v1` | 获取推广列表中素材关联的计划list。 | `/open_api/v1.0/qianchuan/material/ad/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1816411517288523) |
| 136 | `qianchuan_material_get_v1` | 获取账户下素材列表和数据。 | `/open_api/v1.0/qianchuan/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1810701753348235) |
| 137 | `qianchuan_video_by_aweme_get_v1` | 通过抖音主页视频 ID/URL 查询对应广告主素材库中的本地上传视频信息。 | `/open_api/v1.0/qianchuan/video/by_aweme/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1814938748938240) |
| 138 | `qianchuan_video_get_v1` | 用于获取千川素材库视频。 | `/open_api/v1.0/qianchuan/video/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1739309912219663) |

## 人群与定向

DMP 人群上传/推送/删除、定向包、词包推荐。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 139 | `qianchuan_audience_create_by_file_v1` | 基于已上传的数据文件，实现人群上传功能 | `/open_api/v1.0/qianchuan/audience/create_by_file/` | [文档](https://open.oceanengine.com/labels/12/docs/1744041252574208) |
| 140 | `qianchuan_audience_delete_v1` | 用来实现删除人群功能 | `/open_api/v1.0/qianchuan/audience/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1741767312449614) |
| 141 | `qianchuan_audience_push_v1` | 用来实现人群推送功能 | `/open_api/v1.0/qianchuan/audience/push/` | [文档](https://open.oceanengine.com/labels/12/docs/1741767073766413) |
| 142 | `qianchuan_audience_file_part_upload_v1` | 支持用户上传本地大文件分片到DMP数据平台上 | `/open_api/v1.0/qianchuan/audience_file/part_upload/` | [文档](https://open.oceanengine.com/labels/12/docs/1744040155446280) |
| 143 | `qianchuan_audience_file_upload_v1` | 支持用户上传本地小文件到DMP数据平台上 | `/open_api/v1.0/qianchuan/audience_file/upload/` | [文档](https://open.oceanengine.com/labels/12/docs/1744039924310030) |
| 144 | `qianchuan_audience_group_get_v1` | 用于获取千川广告账户下的人群分组信息。 | `/open_api/v1.0/qianchuan/audience_group/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1744039355184140) |
| 145 | `qianchuan_audience_list_get_v1` | 用于获取千川广告账户下人群管理列表（数据同PC后台【数据】-【人群管理】-【人群列表】）。 | `/open_api/v1.0/qianchuan/audience_list/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1741766314771463) |
| 146 | `qianchuan_dmp_audiences_get_v1` | 获取在PC端创建/更新广告计划，定向设置下选择"更多人群"时，所展示的人群包列表信息。 | `/open_api/v1.0/qianchuan/dmp/audiences/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1709032151638039) |
| 147 | `qianchuan_keyword_package_get_v1` | 获取词包推荐关键词 | `/open_api/v1.0/qianchuan/keyword_package/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1777718838286403) |
| 148 | `qianchuan_orientation_package_get_v1` | 用于获取千川广告账户下的定向包列表。 | `/open_api/v1.0/qianchuan/orientation_package/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1741765278816256) |

## 商品 / 店铺 / 品牌

可投商品、店铺绑定账户、店铺/品牌新客投放对象。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 149 | `qianchuan_brand_authorized_get_v1` | 在品牌新客场景下，支持广告主选择具体绑定的品牌进行新客投放，投放到近365天未在该品牌下发生过成交订单的人群 | `/open_api/v1.0/qianchuan/brand/authorized/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1775646836699149) |
| 150 | `qianchuan_product_available_get_v1` | 获取千川账户下店铺内可投商品列表接口。注意：本接口仅支持商家广告主，不支持达人&机构广告主，可通过【获取千川广告主类型】查询广告主类型信息。 | `/open_api/v1.0/qianchuan/product/available/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467688861696) |
| 151 | `qianchuan_shop_advertiser_list_v1` | 当授权账户为PLATFORM_ROLE_SHOP_ACCOUNT抖音店铺账户时，可通过当前接口查询店铺下管理的千川业务账户，用于操作请求千川/随心推相关业务接口。 | `/open_api/v1.0/qianchuan/shop/advertiser/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1697467801357320) |
| 152 | `qianchuan_shop_authorized_get_v1` | 在店铺新客场景下，支持广告主选择具体绑定的店铺进行新客投放，投放到近365天未在该店铺下发生过成交订单的人群 | `/open_api/v1.0/qianchuan/shop/authorized/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1775801786494976) |

## 直播大屏

今日直播间列表、详情、流量、商品、用户洞察。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 153 | `qianchuan_qianchuan_report_today_live_room_config_get_v1` | 获取直播大屏可用指标和维度。 | `/open_api/v1.0/qianchuan/qianchuan/report/today_live/room/config/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1807424096554059) |
| 154 | `qianchuan_today_live_room_detail_get_v1` | 支持获取直播间详情 | `/open_api/v1.0/qianchuan/today_live/room/detail/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763409499649031) |
| 155 | `qianchuan_today_live_room_flow_performance_get_v1` | 支持获取直播间流量表现，对应PC今日直播大屏数据 | `/open_api/v1.0/qianchuan/today_live/room/flow_performance/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763409732890699) |
| 156 | `qianchuan_today_live_room_get_v1` | 支持时间筛选范围内直播间列表，获取广告主指定日期的直播间信息及相关指标数据。 | `/open_api/v1.0/qianchuan/today_live/room/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763408973310988) |
| 157 | `qianchuan_today_live_room_product_list_get_v1` | 支持获取直播间商品列表 | `/open_api/v1.0/qianchuan/today_live/room/product_list/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763410225446924) |
| 158 | `qianchuan_today_live_room_user_get_v1` | 支持获取直播间用户洞察数据 | `/open_api/v1.0/qianchuan/today_live/room/user/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763409882431488) |

## 数据报表

账户/计划/创意/素材/搜索词/直播/全域/长周期订单等报表。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 159 | `qianchuan_report_ad_get_v1` | 获取广告计划数据 | `/open_api/v1.0/qianchuan/report/ad/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466415173644) |
| 160 | `qianchuan_report_ad_material_get_v1` | 获取计划下素材的指标信息。 | `/open_api/v1.0/qianchuan/report/ad/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1803706947586073) |
| 161 | `qianchuan_report_advertiser_get_v1` | 此接口用于获取广告主账户数据。注意：账户报表不再返回字段"marketing_goal" | `/open_api/v1.0/qianchuan/report/advertiser/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466393573376) |
| 162 | `qianchuan_report_creative_get_v1` | 获取广告创意数据 | `/open_api/v1.0/qianchuan/report/creative/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1697466431262732) |
| 163 | `qianchuan_report_custom_config_get_v1` | 获取全域素材数据-可用指标和维度。 | `/open_api/v1.0/qianchuan/report/custom/config/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1824289917859843) |
| 164 | `qianchuan_report_custom_get_v1` | 获取全域素材数据。相关指标和维度可通过获取全域素材数据-可用维度和指标接口获取不同数据主题下的可用维度和指标。 | `/open_api/v1.0/qianchuan/report/custom/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1824289996057844) |
| 165 | `qianchuan_report_live_get_v1` | 支持获取直播整体数据，基于全部流量的情况(包括自然+广告),分析抖音号及直播间在竞价推广中的整体数据表现 | `/open_api/v1.0/qianchuan/report/live/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1763406675800128) |
| 166 | `qianchuan_report_long_transfer_order_config_get_v1` | 查询用户可以用于长周期订单明细的指标和维度。 | `/open_api/v1.0/qianchuan/report/long_transfer/order/config/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1807348855527500) |
| 167 | `qianchuan_report_long_transfer_order_data_get_v1` | 获取长周期订单数据。 | `/open_api/v1.0/qianchuan/report/long_transfer/order/data/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1807348907403268) |
| 168 | `qianchuan_report_long_transfer_order_get_v1` | 用于获取长周期转化价值的订单明细数据。 | `/open_api/v1.0/qianchuan/report/long_transfer/order/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1754619225006091) |
| 169 | `qianchuan_report_material_get_v1` | 用于获取千川广告账户的素材数据，支持查询视频、图片、图文等素材类型的数据。 | `/open_api/v1.0/qianchuan/report/material/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1745207002572807) |
| 170 | `qianchuan_report_search_word_get_v1` | 获取搜索词/关键词数据报表 | `/open_api/v1.0/qianchuan/report/search_word/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1762139117875212) |
| 171 | `qianchuan_report_today_live_room_data_get_v1` | 获取直播大屏数据。 | `/open_api/v1.0/qianchuan/report/today_live/room/data/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1807433722476556) |
| 172 | `qianchuan_report_uni_promotion_config_get_v1` | 获取全域数据-可用维度和指标。 | `/open_api/v1.0/qianchuan/report/uni_promotion/config/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1823296280645708) |
| 173 | `qianchuan_report_uni_promotion_data_get_v1` | 获取全域数据，注意全域数据的可用维度和指标以及各种限制参考【获取全域数据-可用指标和维度】接口 | `/open_api/v1.0/qianchuan/report/uni_promotion/data/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1823297941140569) |
| 174 | `qianchuan_report_uni_promotion_dimension_data_author_get_v1` | 用于获取全域推广抖音号维度数据，支持按天或小时维度查询。 | `/open_api/v1.0/qianchuan/report/uni_promotion/dimension_data/author/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1786236031165513) |
| 175 | `qianchuan_report_uni_promotion_dimension_data_room_get_v1` | 用于获取全域推广直播间维度数据，支持按天或小时维度查询。 | `/open_api/v1.0/qianchuan/report/uni_promotion/dimension_data/room/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1786235355858947) |
| 176 | `qianchuan_report_uni_promotion_get_v1` | 获取全域推广账户维度数据 | `/open_api/v1.0/qianchuan/report/uni_promotion/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1770675169146947) |
| 177 | `qianchuan_report_video_user_lose_get_v1` | 用于获取视频互动流失数据，统计用户点击详情按钮或者左滑进入落地页的点击类行为发生在视频播放的第几秒。 | `/open_api/v1.0/qianchuan/report/video_user_lose/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1745212588656647) |

## 千川工具

抖音号授权、受众预估、灰度白名单、操作日志、一键起量、优惠券白名单。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 178 | `qianchuan_tools_allow_coupon_v1` | 智能优惠券白名单接口，用于查询当前抖音号or直播间是否支持白名单 | `/open_api/v1.0/qianchuan/tools/allow_coupon/` | [文档](https://open.oceanengine.com/labels/12/docs/1771275948928071) |
| 179 | `qianchuan_tools_aweme_auth_v1` | 支持抖音号授权，即将抖音号授权给广告主做广告投放 | `/open_api/v1.0/qianchuan/tools/aweme_auth/` | [文档](https://open.oceanengine.com/labels/12/docs/1771376926549067) |
| 180 | `qianchuan_tools_estimate_audience_v1` | 用于当选择定向后预估大概的受众数量以及曝光量。 | `/open_api/v1.0/qianchuan/tools/estimate_audience/` | [文档](https://open.oceanengine.com/labels/12/docs/1757702925729792) |
| 181 | `qianchuan_tools_gray_v1` | 支持客户通过接口查询广告主ID是否命中各项白名单功能 | `/open_api/v1.0/qianchuan/tools/gray/` | [文档](https://open.oceanengine.com/labels/12/docs/1763675121890315) |
| 182 | `qianchuan_tools_log_search_v1` | 支持查询千川账户/计划维度操作日志。 | `/open_api/v1.0/qianchuan/tools/log_search/` | [文档](https://open.oceanengine.com/labels/12/docs/1832813828161028) |
| 183 | `qianchuan_tools_shop_auth_v1` | 店铺新客定向授权 | `/open_api/v1.0/qianchuan/tools/shop_auth/` | [文档](https://open.oceanengine.com/labels/12/docs/1775801912689664) |
| 184 | `qianchuan_tools_smart_boost_ad_boost_report_get_v1` | 用于获取计划一键起量报告。 | `/open_api/v1.0/qianchuan/tools/smart_boost/ad_boost/report/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1759313983537163) |
| 185 | `qianchuan_tools_smart_boost_ad_boost_set_v1` | 计划一键起量功能设置接口，不支持随心推计划、放量投放的计划、商品托管以及成本稳投的计划 | `/open_api/v1.0/qianchuan/tools/smart_boost/ad_boost/set/` | [文档](https://open.oceanengine.com/labels/12/docs/1759312703695885) |
| 186 | `qianchuan_tools_smart_boost_ad_boost_status_get_v1` | 用于获取计划一键起量状态。 | `/open_api/v1.0/qianchuan/tools/smart_boost/ad_boost/status/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1759313437747204) |
| 187 | `qianchuan_tools_smart_boost_ad_boost_version_get_v1` | 用于获取计划一键起量版本信息。 | `/open_api/v1.0/qianchuan/tools/smart_boost/ad_boost/version/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1759313851340800) |

## 资金转账与充值（v3）

代理商转账、可转余额、充值结果、汇款码查询。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 188 | `account_fund_get_v3` | 为代理商场景，查询账号余额，对齐方舟平台能力。 | `/open_api/v3.0/account/fund/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1812964516306124) |
| 189 | `cg_transfer_can_transfer_balance_get_v3` | 查询转出方与转入方之间最大可转金额，接口内已自动扣除需要预留的竞价消耗保证金，支持查询1:N转账的最大可转金额。 | `/open_api/v3.0/cg_transfer/can_transfer_balance/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1817406123096500) |
| 190 | `cg_transfer_can_transfer_target_list_v3` | 查询当前账户(锚定账户)可以互相转账的账户列表。 | `/open_api/v3.0/cg_transfer/can_transfer_target/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1817407512558874) |
| 191 | `cg_transfer_create_transfer_v3` | 转账-发起转账（代理），支持1:N转账、不停投转账、虚客互转 | `/open_api/v3.0/cg_transfer/create_transfer/` | [文档](https://open.oceanengine.com/labels/12/docs/1798395267632138) |
| 192 | `cg_transfer_query_can_transfer_balance_v3` | 查询减款方与加款方之间最大可转金额，接口内已自动扣除需要预留的竞价消耗保证金，支持查询1:N转账的最大可转金额。 | `/open_api/v3.0/cg_transfer/query_can_transfer_balance/` | [文档](https://open.oceanengine.com/labels/12/docs/1798395239487699) |
| 193 | `cg_transfer_query_transfer_balance_v3` | 查询账户自身转账余额、作为减款方需要预留的竞价消耗保证金。 | `/open_api/v3.0/cg_transfer/query_transfer_balance/` | [文档](https://open.oceanengine.com/labels/12/docs/1798395209349136) |
| 194 | `cg_transfer_query_transfer_detail_v3` | 转账单信息，包括状态、双方账户、转账金额。 | `/open_api/v3.0/cg_transfer/query_transfer_detail/` | [文档](https://open.oceanengine.com/labels/12/docs/1798395284969472) |
| 195 | `cg_transfer_transfer_create_v3` | 发起转账，支持1:N转账、不停投转账 | `/open_api/v3.0/cg_transfer/transfer/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1817406285815898) |
| 196 | `cg_transfer_transfer_balance_get_v3` | 查询账户自身转账余额、作为转出方需要预留的竞价消耗保证金。 | `/open_api/v3.0/cg_transfer/transfer_balance/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1817406311960675) |
| 197 | `cg_transfer_transfer_detail_get_v3` | 转账单信息，包括状态、双方账户、转账金额。 | `/open_api/v3.0/cg_transfer/transfer_detail/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1817406243103171) |
| 198 | `charge_result_v3` | 查询充值结果。 | `/open_api/v3.0/charge/result/` | [文档](https://open.oceanengine.com/labels/12/docs/1832807350934532) |
| 199 | `remittance_code_list_v3` | 根据账号ID或者汇款码查询汇款码信息。 | `/open_api/v3.0/remittance_code/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1834443764106314) |

## 评论与屏蔽

广告评论拉取/回复/隐藏、屏蔽词与屏蔽用户。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 200 | `tools_aweme_banned_create_v3` | 添加屏蔽用户接口，支持根据抖音ID或昵称关键词屏蔽用户 | `/open_api/v3.0/tools/aweme_banned/create/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173428352000) |
| 201 | `tools_aweme_banned_delete_v3` | 删除屏蔽用户接口，支持删除根据抖音ID或昵称关键词的屏蔽规则 | `/open_api/v3.0/tools/aweme_banned/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173530049612) |
| 202 | `tools_aweme_banned_list_v3` | 用于获取屏蔽用户列表。 | `/open_api/v3.0/tools/aweme_banned/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173626394698) |
| 203 | `tools_comment_get_v3` | 用于获取广告账号下的所有评论列表。 | `/open_api/v3.0/tools/comment/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1783172795243529) |
| 204 | `tools_comment_hide_v3` | 隐藏评论接口，用于批量隐藏评论 | `/open_api/v3.0/tools/comment/hide/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173074895881) |
| 205 | `tools_comment_mid2item_id_v3` | 提供由mid查询对应的item_id的能力，仅返回有评论内容的对应抖音视频 | `/open_api/v3.0/tools/comment/mid2item_id/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173172223044) |
| 206 | `tools_comment_reply_v3` | 回复评论接口，用于批量回复评论 | `/open_api/v3.0/tools/comment/reply/` | [文档](https://open.oceanengine.com/labels/12/docs/1783172989448324) |
| 207 | `tools_comment_terms_banned_add_v3` | 批量添加屏蔽词接口 | `/open_api/v3.0/tools/comment/terms_banned/add/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173230750851) |
| 208 | `tools_comment_terms_banned_delete_v3` | 批量删除屏蔽词接口 | `/open_api/v3.0/tools/comment/terms_banned/delete/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173270954060) |
| 209 | `tools_comment_terms_banned_get_v3` | 用于获取屏蔽词接口。 | `/open_api/v3.0/tools/comment/terms_banned/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173348083715) |
| 210 | `tools_comment_terms_banned_update_v3` | 仅支持单个更新屏蔽词（增量更新） | `/open_api/v3.0/tools/comment/terms_banned/update/` | [文档](https://open.oceanengine.com/labels/12/docs/1783173304100874) |
| 211 | `tools_comment_metrics_get_v3` | 获取广告账户下评论的「可见评论数」、「可见负评数」、「可见评论负评率」 | `/open_api/v3.0/tools/comment_metrics/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1783172953221129) |
| 212 | `tools_comment_reply_get_v3` | 用于获取广告账号下的评论回复（用于获取二级评论）。 | `/open_api/v3.0/tools/comment_reply/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1783172901160971) |

## 安全积分

账户累计积分、违规明细与处置详情。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 213 | `security_score_disposal_info_get_v3` | 查看积分处置详情。 | `/open_api/v3.0/security/score_disposal_info/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1809255307204884) |
| 214 | `security_score_total_get_v3` | 查询账户累计积分。 | `/open_api/v3.0/security/score_total/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1809254968749066) |
| 215 | `security_score_violation_event_get_v3` | 查询违规积分明细。 | `/open_api/v3.0/security/score_violation_event/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1809254532005028) |

## 消息订阅

SPI / RDS 订阅任务的推送账户增删查。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 216 | `subscribe_accounts_add_v3` | 对于SPI订阅任务，支持「App维度」/「订阅任务维度」管理推送账户列表；对于RDS订阅任务，支持「订阅任务维度」管理推送账户列表，暂不支持「App维度」 | `/open_api/v3.0/subscribe/accounts/add/` | [文档](https://open.oceanengine.com/labels/12/docs/1818568008750363) |
| 217 | `subscribe_accounts_list_v3` | 查询订阅账户列表。SPI支持App/订阅任务维度管理推送账户，RDS仅支持订阅任务维度。 | `/open_api/v3.0/subscribe/accounts/list/` | [文档](https://open.oceanengine.com/labels/12/docs/1818567554191363) |
| 218 | `subscribe_accounts_remove_v3` | 对于SPI订阅任务，支持「App维度」/「订阅任务维度」管理推送账户列表；对于RDS订阅任务，支持「订阅任务维度」管理推送账户列表，暂不支持「App维度」 | `/open_api/v3.0/subscribe/accounts/remove/` | [文档](https://open.oceanengine.com/labels/12/docs/1818567121016212) |

## 素材预审

连山云视频点播版广告素材预审提交与结果查询。

| # | 工具名 | 描述 | 接口 Path | 文档 |
| --- | --- | --- | --- | --- |
| 219 | `open_material_audit_pro_get_v3` | 广告素材预审结果查询（连山云视频点播版），连山云视频点播版广告素材预审接口对应的审核结果查询接口。 | `/open_api/v3.0/open_material_audit/pro/get/` | [文档](https://open.oceanengine.com/labels/12/docs/1832830677796042) |
| 220 | `open_material_audit_pro_submit_v3` | 支持连山云视频点播的视频进行预审 | `/open_api/v3.0/open_material_audit/pro/submit/` | [文档](https://open.oceanengine.com/labels/12/docs/1832830706491401) |

---

## 说明

1. Path 中的 `v1.0` 为千川主版本；`/open_api/2/` 与 `/open_api/v3.0/` 为平台共用或资金/评论等升级接口。
2. 实际请求需在 Header 携带 `Access-Token`（由「获取 Access Token」接口换取），多数写接口 `Content-Type` 为 `application/json`。
3. 文档链接指向开放平台当前页面 ID，官方改版后若 404，可从 [千川 MCP 工具列表](https://open.oceanengine.com/labels/12/docs/1847297003631945) 重新检索。
