# 文章代码高亮

在 Markdown 围栏起始行标注语言，例如 ```cpp、```c、```rust、```python、```glsl 或 ```hlsl。使用 text 保留纯文本。未标注语言时不会猜测。未知标签产生构建警告，CUDA 暂用 C++ 语法。行内代码和 Mermaid 沿用站点原有处理。

在仓库根目录运行以下命令，需要 Jekyll、jekyll-seo-tag、Node.js 22 以上和 npm。

```sh
jekyll build
npm --prefix _tools ci --ignore-scripts
npm --prefix _tools test
npm --prefix _tools run build
python -m http.server 4000 --directory _build/site
```

单独运行 jekyll serve 仍显示 Rouge。完整构建复制 _site 到 _build/site，并在副本中替换代码块。每次都会重新生成输出目录。测试和构建会校验高亮前后的代码文本，包含空行、缩进和末尾换行。语法识别依赖 Shiki 的 TextMate 语法，不做编译器级的类型推断。

GitHub Pages 需要选择 GitHub Actions 作为发布来源。工作流在功能分支 codex/shiki-highlighting 和面向 main 的 PR 上只验证构建。合入 main 后推送或在 main 手动运行工作流才会发布。保留原有 Jekyll 构建可用于回退。
