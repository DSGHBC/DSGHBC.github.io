---
layout: post 
date: 2025-11-21
title: LaTexTesting
---

# details 测试

{% capture my_content %}

# 这是一个一级标题
## 这是一个二级标题
### 这是一个三级标题
#### 这是一个四级标题
##### 这是一个五级标题
###### 这是一个六级标题

这是一个段落，包含**粗体**和*斜体*文本。

- 列表项 1
  - 1.1
    - 1.1.1
      - 1.1.1.1
- 列表项 2
- 列表项 3

1. 项1
   1. 项1.1
      1. 项1.1.1
   2. 项1.2
2. 项2


> 这是一个引用

{% endcapture %}

{% include details.html summary="点击展开查看详细内容" content=my_content %}

你好呀

这个页面用于测试details标签

**details 测试完毕**

# Code标签测试

```cpp
#include <stdio.h>

using namespace std;

int main(){

    printf("你好!\n");
    cout<<"Hello!"<<endl;
    return 0;
}
```

这个程序混合了`cpp`与`c`的语法。

# Latex 测试

$$
\begin{aligned}
\text{这是块级公式}\qquad & \\
f(x) &= 2x-1 \\
g(x) &= \frac{2-f(x)}{3} \\
h(x) &\le a
\end{aligned}
$$

那么 $I(x)=\frac{U}{R}\cdot\dot{x}$ 就是行内公式。

# mermaid 测试

{% raw %}
<div class="mermaid">
graph LR
现象-->结论
</div>
{% endraw %}
