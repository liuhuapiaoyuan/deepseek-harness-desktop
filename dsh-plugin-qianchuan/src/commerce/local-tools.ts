/** Local shop-management MCP tools (not Ocean Engine APIs). */

export const LOCAL_SHOP_TOOLS = [
  {
    name: 'qianchuan_local_shop_list',
    description: 'List locally saved Qianchuan shops and the currently selected shop.',
  },
  {
    name: 'qianchuan_local_shop_upsert',
    description: 'Create or update a local Qianchuan shop (id, name, advertiserId).',
  },
  {
    name: 'qianchuan_local_shop_remove',
    description: 'Remove a locally saved Qianchuan shop by id.',
  },
  {
    name: 'qianchuan_local_shop_select',
    description: 'Select the current Qianchuan shop used when advertiser_id is omitted.',
  },
] as const
