const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;
if (!token || !guildId) throw new Error("DISCORD_BOT_TOKEN と DISCORD_GUILD_ID が必要です。");

const base = "https://discord.com/api/v10";
async function discord(path, method = "GET", body) {
  const response = await fetch(base + path, {
    method,
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "LuminousCommunionSetup/1.0"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (response.status === 429) {
    await new Promise(resolve => setTimeout(resolve, Math.ceil((data.retry_after || 1) * 1000)));
    return discord(path, method, body);
  }
  if (!response.ok) throw new Error(`Discord API ${response.status}: ${JSON.stringify(data)}`);
  return data;
}

const existingRoles = await discord(`/guilds/${guildId}/roles`);
const roleSpecs = [
  { name: "運営", color: 15844367, hoist: true, mentionable: false },
  { name: "モデレーター", color: 3447003, hoist: true, mentionable: false },
  { name: "参加者", color: 3066993, hoist: true, mentionable: false }
];
for (const spec of roleSpecs) {
  if (!existingRoles.some(role => role.name === spec.name)) {
    await discord(`/guilds/${guildId}/roles`, "POST", spec);
    console.log(`役職を作成: ${spec.name}`);
  } else console.log(`役職は既に存在: ${spec.name}`);
}

const existingChannels = await discord(`/guilds/${guildId}/channels`);
const channelMap = new Map(existingChannels.map(channel => [channel.name, channel]));
async function ensureChannel(name, type, parentId = null, topic = undefined) {
  if (channelMap.has(name)) {
    const found = channelMap.get(name);
    console.log(`チャンネルは既に存在: ${name}`);
    return found;
  }
  const payload = { name, type };
  if (parentId) payload.parent_id = parentId;
  if (topic) payload.topic = topic;
  const created = await discord(`/guilds/${guildId}/channels`, "POST", payload);
  channelMap.set(name, created);
  console.log(`作成: ${name}`);
  return created;
}

const categories = [
  { name: "📌 はじめに", channels: [
    ["はじめに", 0, "Luminous Communionへようこそ。まずは案内とルールを確認してください。"],
    ["お知らせ", 0, "運営からのお知らせを掲載します。"]
  ]},
  { name: "📖 聖典と探求", channels: [
    ["聖典を読む", 0, "Luminous Communionの聖典について。"],
    ["学びと質問", 0, "教義や思想について自由に問い、考えを分かち合う場所です。"]
  ]},
  { name: "🤝 交流とKIZUNA", channels: [
    ["自己紹介", 0, "話せる範囲で自己紹介してください。個人情報の公開は不要です。"],
    ["自由な交流", 0, "日々の出来事や気づきを分かち合いましょう。"]
  ]},
  { name: "📰 ニュース記事", channels: [
    ["ニュース記事", 0, "ルミナスのニュース記事と新着案内を掲載します。記事リンクと情報源を確認してください。"],
    ["ニュースへの意見・感想", 0, "記事への感想、疑問、異なる意見を歓迎します。相手の尊厳を守り、根拠を示して対話しましょう。"]
  ]},
  { name: "🌱 ルミナスライフ", channels: [
    ["日々の実践", 0, "暮らしの中での発見や実践を共有します。"]
  ]},
  { name: "🎵 礼拝と行事", channels: [
    ["礼拝の案内", 0, "オンライン礼拝や行事の案内。"],
    ["礼拝ラウンジ", 2]
  ]},
  { name: "🛡️ 相談と運営", channels: [
    ["運営への連絡", 0, "困りごとや運営への相談はこちらへ。公開したくない個人情報は投稿しないでください。"]
  ]}
];

for (const group of categories) {
  const category = await ensureChannel(group.name, 4);
  for (const [name, type, topic] of group.channels) {
    await ensureChannel(name, type, category.id, topic);
  }
}


// 運営専用エリアを非公開にする（参加者からは見えない）
const refreshedRoles = await discord(`/guilds/${guildId}/roles`);
const managerRole = refreshedRoles.find(role => role.name === "運営");
const moderatorRole = refreshedRoles.find(role => role.name === "モデレーター");
const botUser = await discord("/users/@me");
if (!managerRole || !moderatorRole || !botUser?.id) {
  throw new Error("運営・モデレーター・Botユーザーを確認できません。安全のため非公開設定を中止しました。");
}
const staffCategory = await ensureChannel("🔒 運営専用", 4);
const staffOverwrites = [
  { id: guildId, type: 0, allow: "0", deny: "1024" },
  { id: managerRole.id, type: 0, allow: "68608", deny: "0" },
  { id: moderatorRole.id, type: 0, allow: "68608", deny: "0" },
  { id: botUser.id, type: 1, allow: "68608", deny: "0" }
];
await discord(`/channels/${staffCategory.id}`, "PATCH", { permission_overwrites: staffOverwrites });
const staffRoom = await ensureChannel("運営内部", 0, staffCategory.id, "運営・モデレーター専用。個人情報や相談内容は必要最小限の範囲で慎重に扱ってください。");
await discord(`/channels/${staffRoom.id}`, "PATCH", { permission_overwrites: staffOverwrites });
console.log("運営専用カテゴリとチャンネルを非公開に設定しました。");

console.log("Luminous Communionの基本チャンネル構成を確認しました。");
console.log("注意: 役職の権限調整、非公開相談窓口、モデレーション設定は管理者がDiscord上で最終確認してください。");
