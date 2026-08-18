/**
 * Templater user script for creating a Jekyll post.
 * Called by template/Post.md with: tp.user.new_blog_post(tp)
 */
module.exports = async function newBlogPost(tp) {
  const topics = [
    { label: "人工智能", value: "artificial-intelligence" },
    { label: "计算机图形学", value: "computer-graphics" },
    { label: "计算机视觉", value: "computer-vision" },
    { label: "暂不分类", value: "" },
  ];

  const title = (await tp.system.prompt("文章标题"))?.trim();
  if (!title) {
    new Notice("已取消：文章标题不能为空");
    return "";
  }

  const selectedTopic = await tp.system.suggester(
    topics.map((topic) => topic.label),
    topics.map((topic) => topic.value),
    false,
    "选择文章领域",
  );

  if (selectedTopic === null || selectedTopic === undefined) {
    new Notice("已取消创建文章");
    return "";
  }

  const description = (await tp.system.prompt("文章摘要（可留空）", ""))?.trim() ?? "";
  const tagInput = (await tp.system.prompt("标签（使用逗号分隔，可留空）", "")) ?? "";
  const tags = tagInput
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  const slug = title
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*#^[\]]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) {
    new Notice("已取消：文章标题无法生成有效文件名");
    return "";
  }

  const date = tp.date.now("YYYY-MM-DD");
  const target = `_posts/${date}-${slug}`;
  await tp.file.move(target);

  const yamlString = (value) => JSON.stringify(value);
  const lines = [
    "---",
    "layout: post",
    `title: ${yamlString(title)}`,
    `date: ${date}`,
  ];

  if (description) lines.push(`description: ${yamlString(description)}`);
  if (selectedTopic) lines.push("topics:", `  - ${selectedTopic}`);
  if (tags.length) {
    lines.push("tags:");
    tags.forEach((tag) => lines.push(`  - ${yamlString(tag)}`));
  }

  lines.push("---", "", "# 1 ", "");
  return lines.join("\n");
};
