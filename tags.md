---
layout: base
title: 标签
description: "按标签浏览 DSGH 的文章。"
permalink: /tags/
body_class: taxonomy-page
---
<header class="taxonomy-hero">
  <p class="home-eyebrow">文章索引</p>
  <h1>标签</h1>
  <p>用于标记文章涉及的具体技术、工具与概念。</p>
</header>

{% assign sorted_tags = site.tags | sort %}
<nav class="tag-index" aria-label="全部标签">
  {% for tag in sorted_tags %}
    <a href="#{{ tag[0] | slugify }}">{{ tag[0] }} <span>{{ tag[1].size }}</span></a>
  {% endfor %}
</nav>

<div class="tag-groups">
  {% for tag in sorted_tags %}
  <section class="tag-group" id="{{ tag[0] | slugify }}">
    <h2>#{{ tag[0] }}</h2>
    <ol class="blog-list">
      {% for post in tag[1] %}
      <li>
        <a href="{{ post.url | relative_url }}">
          <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time>
          <span class="post-title">{{ post.title }}</span>
        </a>
      </li>
      {% endfor %}
    </ol>
  </section>
  {% endfor %}
</div>

