/**
 * Templater user script for inserting a reusable Jekyll details block.
 * Called by template/Details.md with: tp.user.new_details(tp)
 */
module.exports = async function newDetails(tp) {
  const summary = (await tp.system.prompt("Details 标题（summary）"))?.trim();
  if (!summary) {
    new Notice("已取消：summary 不能为空");
    return "";
  }

  const contentName = (await tp.system.prompt("捕获内容的变量名", "content"))?.trim();
  if (!contentName) {
    new Notice("已取消：变量名不能为空");
    return "";
  }

  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(contentName)) {
    new Notice("已取消：变量名只能包含英文字母、数字和下划线，且不能以数字开头");
    return "";
  }

  const escapedSummary = summary
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');

  return [
    `{% capture ${contentName} %}`,
    tp.file.cursor(),
    "{% endcapture %}",
    "",
    `{% include details.html summary="${escapedSummary}" content=${contentName} %}`,
  ].join("\n");
};
