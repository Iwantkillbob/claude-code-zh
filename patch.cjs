#!/usr/bin/env node
/**
 * Claude Code VS Code 扩展汉化补丁
 * 支持版本：2.x（自动探测最新版本）
 * 用法：node patch.cjs [apply|restore]
 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const ACTION = process.argv[2] || 'apply';

// 自动探测扩展目录
function findExtDir() {
  const extRoot = path.join(os.homedir(), '.vscode', 'extensions');
  if (!fs.existsSync(extRoot)) throw new Error('找不到 VS Code 扩展目录：' + extRoot);
  const dirs = fs.readdirSync(extRoot).filter(d => /^anthropic\.claude-code-\d/.test(d)).sort().reverse();
  if (!dirs.length) throw new Error('找不到 Claude Code 扩展，请先安装。');
  return path.join(extRoot, dirs[0]);
}

const extDir = findExtDir();
const webviewFile = path.join(extDir, 'webview', 'index.js');
const bakFile = webviewFile + '.bak';

console.log('扩展目录:', extDir);

// ───────────────── restore ─────────────────
if (ACTION === 'restore') {
  if (!fs.existsSync(bakFile)) { console.error('未找到备份文件，无法还原。'); process.exit(1); }
  fs.copyFileSync(bakFile, webviewFile);
  console.log('✅ 已还原为英文原版，请在 VS Code 中执行「Reload Window」。');
  process.exit(0);
}

// ───────────────── apply ─────────────────
if (!fs.existsSync(webviewFile)) { console.error('找不到 webview/index.js'); process.exit(1); }

// 备份
if (!fs.existsSync(bakFile)) {
  fs.copyFileSync(webviewFile, bakFile);
  console.log('已备份原文件到 index.js.bak');
} else {
  console.log('备份已存在，跳过备份');
}

let s = fs.readFileSync(webviewFile, 'utf8');
let total = 0;
const missed = [];

function rep(oldS, newS) {
  const n = s.split(oldS).length - 1;
  if (n === 0) { missed.push(oldS.slice(0, 60)); return; }
  s = s.split(oldS).join(newS);
  total += n;
}
function lit(en, zh) { rep('"' + en + '"', '"' + zh + '"'); }

// ===================== 分区导航标题（必须与 registerAction 第二参数保持一致） =====================
rep('["Context","Model","Customize","Slash Commands","Settings","Support"]',
    '["上下文","模型","自定义","斜杠命令","设置","支持"]');
rep('},"Context",', '},"上下文",');
rep('},"Model",', '},"模型",');
rep('},"Customize",', '},"自定义",');
rep('},"Slash Commands",', '},"斜杠命令",');
rep('},"Settings",', '},"设置",');
rep('},"Support",', '},"支持",');
rep('t==="Context"', 't==="上下文"');
rep('t==="Model"', 't==="模型"');
rep('t==="Slash Commands"', 't==="斜杠命令"');

// ===================== 截图中的菜单项 =====================
lit('Filter actions…', '筛选操作…');
lit('Attach file…', '附加文件…');
lit('Mention file from this project…', '引用此项目中的文件…');
lit('Clear conversation', '清空对话');
lit('Rewind', '回退');
lit('Rewind to…', '回退到…');
lit('Switch model…', '切换模型…');
lit('Switch models when a message is flagged', '当消息被安全机制标记时切换模型');
lit('When safeguards flag a message, automatically switch to a different model to keep chatting. When off, your session will pause instead.',
    '当安全机制标记某条消息时，自动切换到其他模型以继续对话。关闭此开关时，会话将改为暂停。');
lit('Account & usage…', '账户与用量…');
lit('Account & Usage', '账户与用量');
lit('View account info and usage limits', '查看账户信息和用量限额');

// ===================== 思考 / 强度 =====================
lit('Thinking...', '思考中…');
rep('`Thought for ${Math.round(r/1000)}s`', '`已思考 ${Math.round(r/1000)} 秒`');
rep('label:"Thinking"', 'label:"思考"');
lit('Toggle extended thinking mode', '切换扩展思考模式');
rep('label:"Effort"', 'label:"思考强度"');
rep('children:[b(yXe,{}),"Effort",E("span"', 'children:[b(yXe,{}),"思考强度",E("span"');
lit('Set how hard the model tries', '设置模型的思考强度');
lit('Click or drag to set effort level', '点击或拖动设置思考强度');
lit('Click to cycle effort level', '点击切换思考强度');
lit('Toggle fast mode', '切换快速模式');
lit('Toggle fast mode for faster responses (Opus only)', '切换快速模式以获得更快响应（仅 Opus）');
rep('xhigh:"Extra high"', 'xhigh:"超高"');
rep('high:"High"', 'high:"高"');
rep('medium:"Medium"', 'medium:"中"');
rep('low:"Low"', 'low:"低"');

// ===================== 权限模式 =====================
rep('label:"Manual"', 'label:"手动"');
rep('label:"Auto"', 'label:"自动"');
rep('??"Auto":"Auto"', '??"自动":"自动"');
lit('Claude will ask for approval before making each edit', 'Claude 每次修改前都会请求你的批准');
lit('Claude will approve actions that pass a safety check and pause for anything risky', 'Claude 会自动批准通过安全检查的操作，遇到有风险的操作会暂停');
lit('Claude will not ask for approval before running potentially dangerous commands', 'Claude 运行潜在危险命令前不会请求批准');
lit('Claude will edit your selected text or the whole file', 'Claude 将修改你选中的文本或整个文件');
lit('Claude will explore the code and present a plan before editing', 'Claude 将先探索代码并给出计划，然后再动手修改');
lit('Edit automatically', '自动编辑');
lit('Bypass permissions', '跳过权限确认');
lit('Let Claude edit without stopping', '让 Claude 连续编辑不再停顿');
lit('Use Plan mode for complex changes', '复杂修改使用计划模式');
rep('label:"Plan"', 'label:"计划"');
lit('Permissions', '权限');

// ===================== 对话 / 会话 =====================
lit('New conversation', '新对话');
lit('Start a new conversation', '开始新对话');
lit('Resume conversation', '恢复对话');
lit('Continue a previous conversation', '继续之前的对话');
lit('Continue here', '在此继续');
lit('Continue without switching branch', '不切换分支，直接继续');
lit('Switch branch & continue', '切换分支并继续');
lit('Delete session', '删除会话');
lit('Rename session', '重命名会话');
lit('Search sessions…', '搜索会话…');
lit('Session (5hr)', '会话（5 小时）');
lit('Weekly (7 day)', '每周（7 天）');
lit('Weekly Sonnet', '每周 Sonnet');
lit('Restore code and conversation to an earlier point', '将代码和对话恢复到之前的某个时间点');
lit('Share conversation with team members', '与团队成员分享对话');
lit('Share with team (internal)', '与团队分享（内部）');
lit('Open a new conversation in a new tab', '在新标签页中打开新对话');

// ===================== 上下文 / 附件 =====================
lit('Add context', '添加上下文');
lit('Add browser tabs to the conversation', '将浏览器标签页加入对话');
lit('Add files or folders to the conversation', '将文件或文件夹加入对话');
lit('Attach files from your computer', '从电脑附加文件');
lit('Upload a file to include in conversation', '上传文件加入对话');
lit('Upload from computer', '从电脑上传');
lit('Remove attachment', '移除附件');
lit('Screenshot', '截图');
lit('Context usage', '上下文用量');
lit('Reference a project file with @mention', '用 @ 引用项目文件');
lit('Open folder…', '打开文件夹…');

// ===================== 配置 / 插件 / MCP =====================
lit('General config…', '通用配置…');
lit('MCP servers', 'MCP 服务器');
lit('Configure Model Context Protocol servers', '配置 MCP（Model Context Protocol）服务器');
lit('Manage plugins', '管理插件');
lit('Plugins', '插件');
lit('Search plugins…', '搜索插件…');
lit('Install, enable, or disable plugins', '安装、启用或禁用插件');
lit('Uninstall and remove plugin', '卸载并移除插件');
lit('Official Claude Code marketplace', 'Claude Code 官方插件市场');
lit('GitHub repo, URL, or path…', 'GitHub 仓库、URL 或路径…');
lit('Hooks', '钩子');
lit('Output styles', '输出风格');
lit('Open Claude Code Extension configuration', '打开 Claude Code 扩展配置');
lit('Reset onboarding [internal]', '重置引导流程［内部］');
lit('Restart the onboarding flow', '重新开始引导流程');
lit('Saves to ~/.claude/settings.json', '保存到 ~/.claude/settings.json');

// ===================== 记忆 / 技能 / 智能体 =====================
rep('label:"Memory"', 'label:"记忆"');
lit('Memory files', '记忆文件');
lit('Give Claude rules to remember', '给 Claude 设置需要记住的规则');
lit('Skills', '技能');
lit('Agents', '智能体');
lit('Custom agents', '自定义智能体');
lit('Subagents', '子智能体');
lit('Make a CLAUDE.md file for instructions Claude will read every single time.', '创建 CLAUDE.md 文件，Claude 每次都会读取其中的指示。');
lit('Tired of repeating yourself? Tell Claude to remember what you\'ve told it using CLAUDE.md.', '厌倦了重复劳动？用 CLAUDE.md 让 Claude 记住你告诉它的内容。');

// ===================== 账户 / 登录 =====================
lit('Switch account', '切换账户');
lit('Log in with a different account', '使用其他账户登录');
lit('Login failed', '登录失败');
lit('Auth method', '认证方式');
lit('Authentication failed', '认证失败');
rep('label:"Organization"', 'label:"组织"');
rep('label:"Email"', 'label:"邮箱"');
lit('Use your Claude Pro, Team, or Enterprise subscription', '使用你的 Claude Pro、Team 或 Enterprise 订阅');
lit('Failed to clear authentication', '清除认证信息失败');
lit('Failed to submit OAuth code', '提交 OAuth 验证码失败');
lit('Failed to submit callback URL', '提交回调 URL 失败');

// ===================== 反馈 =====================
lit('Good response', '回答得好');
lit('Bad response', '回答有问题');
rep('label:"Good"', 'label:"好"');
rep('label:"Bad"', 'label:"差"');
rep('label:"Fine"', 'label:"一般"');
rep('label:"Okay"', 'label:"确定"');
lit('What went wrong?', '哪里出了问题？');
lit('Tell us more (optional)', '告诉我们更多（可选）');
lit('Report model issues to the research team', '向研究团队反馈模型问题');
lit('Failed to create worktree', '创建 worktree 失败');
lit('Failed to disable server', '禁用服务器失败');
lit('Failed to enable server', '启用服务器失败');
lit('Failed to load MCP servers', '加载 MCP 服务器失败');
lit('Failed to reconnect', '重新连接失败');
lit('Failed to teleport session', '转移会话失败');
lit('Enter worktree name', '输入 worktree 名称');

// ===================== 编辑器 / 按钮 =====================
lit('Copy code', '复制代码');
lit('Copy to clipboard', '复制到剪贴板');
lit('Cancel', '取消');
lit('Never mind', '算了');
lit('Message actions', '消息操作');
lit('Remove comment', '移除评论');
lit('Describe the change you want...', '描述你想要的修改…');
lit('Tell Claude what to do instead', '告诉 Claude 应该怎么做');
lit('Type your answer…', '输入你的回答…');
lit('Close preview (Esc)', '关闭预览（Esc）');
lit('Accept Inline Edit', '接受行内编辑');
lit('Reject Inline Edit', '拒绝行内编辑');
lit('Jump to Inline Edit', '跳到行内编辑');
lit('Jump Back from Inline Edit', '从行内编辑跳回');
lit('Trigger Inline Edit', '触发行内编辑');
rep('title:"Accept"', 'title:"接受"');
rep('title:"Reject"', 'title:"拒绝"');
rep('title:"Add"', 'title:"添加"');
lit('Jump Back', '跳回');
lit('Jump To Edit', '跳到编辑处');
lit('Find and Replace', '查找和替换');
lit('Disconnect notebook', '断开 Notebook 连接');
lit('Highlight code and ask for edits', '选中代码并让 Claude 修改');
lit('Prompt Claude to write code', '让 Claude 编写代码');
lit('Claude knows which file you\'re viewing in VS Code, and can see what\'s selected. Highlight code in the editor, then prompt Claude to edit it.',
    'Claude 知道你在 VS Code 中查看的文件，也能看到选中的内容。在编辑器中选中代码，然后让 Claude 修改它。');
lit('Change the AI model', '更改 AI 模型');
lit('Browse the web', '浏览网页');
lit('Learn Claude Code', '了解 Claude Code');
lit('View help docs', '查看帮助文档');
lit('Open help documentation', '打开帮助文档');
lit('Open Claude in Terminal', '在终端中打开 Claude');
lit('Open a new Claude instance in the Terminal', '在终端中打开新的 Claude 实例');
lit('Use Claude Code in the terminal to configure MCP servers. They’ll work here, too!', '在终端中使用 Claude Code 配置 MCP 服务器，在这里同样生效！');
lit('What to do first? Ask about this codebase or we can start writing code.', '先做什么？可以问问这个代码库的情况，或者直接开始写代码。');
lit('You’ve come to the absolutely right place!', '你来对地方了！');
lit('Paste as', '粘贴为');
lit('Source Action...', '源代码操作…');

// ===================== 终端继续弹窗 =====================
lit('Continue in Terminal to manage plugins?', '在终端中继续以管理插件？');
lit('Continue in Terminal to change output style?', '在终端中继续以更改输出风格？');
lit('Continue in Terminal to configure agents?', '在终端中继续以配置智能体？');
lit('Continue in Terminal to configure hooks?', '在终端中继续以配置钩子？');
lit('Continue in Terminal to edit memory?', '在终端中继续以编辑记忆？');
lit('Continue in Terminal to manage permissions?', '在终端中继续以管理权限？');
lit('After installing plugins, reload this extension to use them here.', '安装插件后，重新加载此扩展即可在此使用。');
lit('Output style is set via /config. After changing it in Terminal and reloading this extension, you\'ll be able to use it here.',
    '输出风格通过 /config 设置。在终端中更改并重新加载此扩展后，即可在此使用。');
lit('Once agents are configured in Terminal, you can reload this extension and ask Claude to use them here.',
    '在终端中配置好智能体后，重新加载此扩展，即可让 Claude 在此使用它们。');
lit('Once hooks are configured in this repository, they\'ll be active in your IDE, too.',
    '在此仓库中配置好钩子后，它们也会在你的 IDE 中生效。');
lit('Once configured, memories will be picked up by Claude Code here in your IDE.',
    '配置完成后，IDE 中的 Claude Code 会读取这些记忆。');
lit('Permission settings are shared between Terminal and this IDE.', '权限设置在终端和此 IDE 之间共享。');
lit('After making changes, exit Claude in Terminal, and reload the IDE extension to use them here.',
    '更改后，退出终端中的 Claude 并重新加载 IDE 扩展，即可在此使用。');
lit('Continue in Terminal', '在终端中继续');
lit('Install and manage plugins', '安装和管理插件');
lit('Change response formatting style', '更改回复格式风格');
lit('Configure custom agents', '配置自定义智能体');
lit('Set up event hooks', '设置事件钩子');
lit('Manage Claude\'s memory', '管理 Claude 的记忆');
lit('Manage permission settings', '管理权限设置');

// ===================== 用量/费用提示 =====================
lit('Fable 5 runs on usage credits, billed separately from your plan. You don\'t have usage credits yet.',
    'Fable 5 使用用量额度计费，与你的订阅计划分开计费。你目前还没有用量额度。');
lit('Uncached input is expensive, and often happens when sending a message to a session that has gone idle. /compact before stepping away keeps the cold-start small.',
    '未缓存的输入费用较高，通常发生在向已闲置的会话发送消息时。离开前执行 /compact 可以减小冷启动开销。');
lit('Longer sessions are more expensive even when cached. /compact mid-task, /clear when switching to new tasks.',
    '即使有缓存，会话越长费用越高。任务中途用 /compact，切换新任务时用 /clear。');
lit('Each subagent runs its own requests. Be deliberate about spawning them — and consider configuring a cheaper model for simpler subagents.',
    '每个子智能体都会独立发起请求。请谨慎创建——并考虑为简单的子智能体配置更便宜的模型。');
lit('All sessions share one limit. If you don\'t need them all at once, queueing uses it more evenly.',
    '所有会话共享一个限额。如果不需要同时进行，排队使用会更均衡。');
lit('These are often background/loop sessions. Continuous usage can add up quickly so make sure it is intentional.',
    '这些通常是后台/循环会话，持续使用会快速累积用量，请确保是有意为之。');
lit('If this runs frequently, consider configuring its subagents with a cheaper model or tightening their prompts.',
    '如果它运行频繁，可考虑为其子智能体配置更便宜的模型，或精简它们的提示词。');
lit('Heavy skills can be scoped down or run with a cheaper model via skill frontmatter.',
    '耗资源的技能可以通过技能 frontmatter 缩小范围，或使用更便宜的模型运行。');
lit('Review what this plugin contributes — its agents, skills, and MCP tools all count toward your limit.',
    '检查此插件贡献的内容——它的智能体、技能和 MCP 工具都会计入你的限额。');
lit('MCP tool results stay in context for the rest of the session. /compact to flush them, or disable servers you don\'t need.',
    'MCP 工具结果会在会话剩余时间内一直占用上下文。用 /compact 清理，或禁用不需要的服务器。');
lit('In Ask before editing mode, Claude will never change files without approval.',
    '在「编辑前询问」模式下，Claude 未经批准绝不会修改文件。');
lit('Fable 5 limit', 'Fable 5 限额');
lit('Fable 5 requires usage credits', 'Fable 5 需要用量额度');
lit('Continue with Fable 5', '继续使用 Fable 5');
lit('Continue on Fable 5 with usage credits?', '使用用量额度继续使用 Fable 5？');
lit('Manage usage on claude.ai', '在 claude.ai 上管理用量');
lit('View usage', '查看用量');

// ===================== 计划模式 =====================
lit('Plan Mode', '计划模式');
lit('Accept this plan?', '接受这个计划吗？');
lit('No, keep planning', '不，继续规划');
lit('Plan updated', '计划已更新');
lit('Stayed in plan mode', '保持计划模式');

// ===================== 权限确认 =====================
lit('Yes, allow access to ', '是，允许访问 ');
lit('Yes, and don\'t ask again', '是，且不再询问');
lit('Yes, and manually approve edits', '是，并手动批准编辑');
lit('Allow this search', '允许此次搜索');
lit('Allow this glob command', '允许此 glob 命令');
lit('Allow this grep command', '允许此 grep 命令');
lit('Does this look right?', '这样对吗？');

// ===================== 状态 / 通知 =====================
lit('Task Failed', '任务失败');
lit('Task Completed', '任务已完成');
lit('Terminal opened', '终端已打开');
lit('Terminal Command Failed', '终端命令失败');
lit('Terminal Command Succeeded', '终端命令成功');
lit('Browser connected', '浏览器已连接');
lit('Disconnect browser', '断开浏览器连接');
lit('Not connected', '未连接');
lit('Check connection', '检查连接');
lit('Not authenticated', '未认证');
lit('Needs Auth', '需要认证');
lit('Authenticated successfully', '认证成功');
lit('Clear authentication', '清除认证信息');
lit('Model not found', '未找到模型');
lit('Tool interrupted', '工具调用已中断');
lit('User cancelled the edit', '用户取消了编辑');
lit('Image uploaded', '图片已上传');
lit('Text retrieved', '已获取文本');
lit('Script executed', '脚本已执行');
lit('Input completed', '输入完成');
lit('Tabs read', '已读取标签页');
lit('Page read', '已读取页面');
lit('Checking working directory', '正在检查工作目录');
lit('Connecting to claude.ai/code…', '正在连接 claude.ai/code…');
lit('Loading available plugins…', '正在加载可用插件…');
lit('An unexpected bug occurred.', '出现了意外错误。');
lit('Failed to create git worktree:', '创建 git worktree 失败：');
lit('Failed to list remote sessions:', '获取远程会话列表失败：');
lit('Refresh and continue', '刷新并继续');
lit('Continue without refreshing', '不刷新直接继续');

// ===================== 语音 =====================
lit('Voice dictation', '语音听写');
lit('Stop recording', '停止录音');
lit('Voice Recording Started', '录音已开始');
lit('Voice Recording Stopped', '录音已停止');
lit('Microphone access denied', '麦克风访问被拒绝');

// ===================== 界面通用 =====================
lit('Welcome to Claude Code', '欢迎使用 Claude Code');
lit('Hide onboarding', '隐藏引导');
lit('Refresh marketplace', '刷新插件市场');
lit('Remove marketplace', '移除插件市场');
lit('Session history', '会话历史');
lit('Show command menu (/)', '显示命令菜单（/）');
lit('Only for this session (not saved)', '仅本次会话（不保存）');
lit('Read More', '阅读更多');
lit('Show More', '显示更多');
lit('Show Less', '收起');
lit('Show more', '显示更多');
lit('Show less', '收起');
lit('Open Link', '打开链接');
lit('Copy Link', '复制链接');
lit('Open artifact ↗', '打开 Artifact ↗');
lit('Learn more', '了解更多');
lit('Ready to code?', '准备好写代码了吗？');
lit('What does this code do?', '这段代码是做什么的？');
lit('Write a test for a recent change', '为最近的修改编写测试');
lit('Just create a sample file', '直接创建示例文件');
lit('Fork and rewind', '分叉并回退');
lit('No results found', '未找到结果');
lit('No matches found', '未找到匹配内容');
lit('No files found', '未找到文件');
lit('No Changed Files', '没有改动的文件');
lit('Name is required', '名称不能为空');
lit('Toggle all checkboxes', '切换所有复选框');
lit('Copy code to clipboard', '复制代码到剪贴板');
lit('An unexpected bug occurred.', '出现了意外错误。');
lit('Dismiss error', '关闭错误提示');
lit('Dismiss warning', '关闭警告');
lit('Close dialog', '关闭对话框');
lit('Close Banner', '关闭横幅');
lit('Close banner', '关闭横幅');
lit('Select a command', '选择一个命令');
lit('Revert Block', '还原代码块');
lit('Revert Change', '还原更改');
lit('Revert this change', '还原此更改');
lit('Revert Selected Changes', '还原选中的更改');
lit('Type /model to pick the right tool for the job.', '输入 /model 选择合适的模型。');
lit('Adjust settings', '调整设置');
lit('Send feedback', '发送反馈');

// ===================== 引导提示与杂项 =====================
lit('New session', '新建会话');
lit('View and control this session from claude.ai/code',
    '从 claude.ai/code 查看和控制此会话');
lit('By default, Claude asks you before editing a file. Press Shift-Tab or click the mode picker to switch to Auto-Accept mode. Then, send a prompt and watch Claude edit without stopping!',
    '默认情况下，Claude 会在编辑文件前询问你。按 Shift-Tab 或点击模式选择器切换到自动接受模式，然后发送提示，即可看到 Claude 不间断地编辑！');
lit('Press Shift-Tab twice, or click the mode picker twice, to cycle into Plan Mode. This forces Claude to write a detailed plan before it can edit any code.',
    '按两次 Shift-Tab，或点击两次模式选择器，即可切换进入计划模式。这会强制 Claude 在编辑任何代码前先写出详细计划。');
lit('Connect new sessions to claude.ai/code automatically so you can view and control them from the web.',
    '自动将新会话连接到 claude.ai/code，让你可以从网页端查看和控制它们。');
lit('Remote Control is active · Continue here, on your phone, or at',
    '远程控制已激活 · 在此处、手机或');

// ─────────────────────────────────────────────────────────────────────────
fs.writeFileSync(webviewFile, s, 'utf8');
console.log('');
console.log('✅ 汉化完成，共替换 ' + total + ' 处');
if (missed.length) {
  console.log('⚠️  以下字符串未匹配到（可能已汉化或版本不同）：');
  missed.forEach(m => console.log('   ' + m));
}
console.log('');
console.log('📌 请在 VS Code 中执行「Reload Window」（Ctrl+Shift+P → Reload Window）使修改生效。');
