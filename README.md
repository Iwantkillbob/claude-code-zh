# Claude Code VS Code 扩展汉化补丁

将 Claude Code VS Code 扩展的界面文字汉化为中文。

> **为什么需要这个？**
> Claude Code 官方没有提供 i18n 支持，界面字符串全部硬编码在扩展打包文件里。
> `/config language=chinese` 只影响 Claude 的回复语言，不影响界面文字本身。

## 效果预览

| 原英文 | 汉化后 |
|--------|--------|
| Filter actions… | 筛选操作… |
| Attach file… | 附加文件… |
| Switch model… | 切换模型… |
| Account & usage… | 账户与用量… |
| Thinking | 思考 |
| Effort | 思考强度 |
| Continue in Terminal | 在终端中继续 |
| Plan Mode | 计划模式 |
| Context / Model / Customize / Settings | 上下文 / 模型 / 自定义 / 设置 |

汉化覆盖范围：菜单项、按钮标签、弹窗标题与描述、权限确认对话框、状态通知、用量提示、计划模式界面、查找替换组件等，共 **400+ 处**。

## 支持版本

- Claude Code VS Code 扩展 **2.x**（自动探测最新版本）
- 已在 **v2.1.220** 上测试
- 每次扩展自动更新后需要重新执行补丁（见[自动化方案](#自动化方案可选)）

## 使用方法

### 方法一：直接运行（推荐）

**前提：** 已安装 [Node.js](https://nodejs.org/)（v16+）和 Claude Code VS Code 扩展。

```bash
# 克隆仓库
git clone https://github.com/KKKKhazix/claude-code-zh.git
cd claude-code-zh

# 应用汉化
node patch.cjs

# 在 VS Code 中执行 Reload Window 使修改生效
# Ctrl+Shift+P → 输入 "Reload Window" → 回车
```

### 方法二：单文件使用

直接下载 `patch.cjs`，在任意目录运行：

```bash
node patch.cjs
```

### 还原英文原版

```bash
node patch.cjs restore
```

## 注意事项

1. **扩展更新会覆盖补丁。** Claude Code 扩展自动更新后，补丁会被覆盖，重新运行 `node patch.cjs` 即可。

2. **备份文件。** 首次执行时会自动备份原文件为 `index.js.bak`，`restore` 命令从此备份还原。如需彻底还原，也可以在 VS Code 中直接卸载再重装扩展。

3. **VS Code 可能提示扩展损坏。** 这是因为修改了扩展文件导致签名校验失败，属于正常现象，**不影响使用**。点击"仍然继续"或忽略提示即可。如果不想看到该提示，可以在 `settings.json` 中添加：
   ```json
   "extensions.ignoreRecommendations": true
   ```
   （注意这不能完全屏蔽损坏提示，如果无法接受该提示，建议使用英文版。）

4. **仅修改本地文件。** 不会向任何服务器发送数据，完全离线操作。

## 自动化方案（可选）

每次扩展更新后自动重新打补丁：在 Claude Code 的 `settings.json` 中添加钩子：

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node /path/to/claude-code-zh/patch.cjs 2>/dev/null; exit 0"
          }
        ]
      }
    ]
  }
}
```

将 `/path/to/claude-code-zh/patch.cjs` 替换为实际路径。

## 贡献 / 补充翻译

如果发现有遗漏的英文界面文字：

1. Fork 本仓库
2. 在 `patch.cjs` 末尾的对应分区添加翻译条目：
   ```js
   lit('English text here', '中文翻译');
   ```
3. 提交 Pull Request，注明是哪个版本的扩展、哪个界面的文字

## License

MIT
