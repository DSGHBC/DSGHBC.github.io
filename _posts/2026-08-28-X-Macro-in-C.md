---
layout: post
title: X Macro in C
date: 2026-08-28
description: 在C中使用XMacro技巧在编译期生成代码
tags:
  - c
  - 元编程
  - 编译期
  - 宏
---
# 1 介绍

表驱动宏指的是我们维护一个宏表, 然后我们可以利用宏表来批量的生成代码.

{% capture code %}
<script src="https://gist.github.com/DSGHBC/1a6d0ec19ea7103623fa9dcd776d862d.js"></script>
{% endcapture %}
{% include details.html summary="完整代码" content=code %}
# 2 例子

## 2.1 宏表

```c
#define ERROR_TABLE                         \
  X(SUCCESS , 0  , "Operation Successful")  \
  X(NULL_PTR, -1 , "Null pointer Detected") \
  X(NO_MEM  , -2 , "Out of Memory")         \
  X(IO      , -3 , "I/O Device Error")      \
  X(TIMEOUT , -4 , "Connection Timeout")
```

在上面的例子中, 我们看到我们实际上是维护了一个列表, 这里面的所有元素有相同的结构, 如下

```
  X(String, int, String) \
```

这里 `\` 用于转义换行符, 作用是**连接**每一行, 而`X` 是一个**宏**, 这个宏我们没有定义, 只是此刻有这样一个宏存在.

所以我们知道, **表驱动宏**本质上是一组**宏函数**, 在我们需要的时候自己合理的定义宏, 进而生成一组对应的函数.

## 2.2 使用: 生成枚举类型

我们维护了一个列表, 现在用他生成枚举类型, 我们不需要手动的把他写好, 我们只需要写出对应的生成 `X` 宏即可.

```c
#define X(name, id, str) ERR_##name = id,
typedef enum{
	ERROR_TABLE
} ErrorCode;
#undef X
```

生成的代码如下

```c
typedef enum {
  ERR_SUCCESS    =  0,
  ERR_NULL_PTR   = -1,
  ERR_NO_MEM     = -2,
  ERR_IO         = -3,
  ERR_TIMEOUT    = -4,
} ErrorCode;
```

## 2.3 使用: 初始化列表

```c
#define X(name, id, str) [id] = str,
static const char *errorMessage[] = {
	ERROR_TABLE
};
#undef X
```

在这里, 我们的每一项都被替换成了 `[id] = str` 的格式.但是不要忘了我们的宏表声明的时候内部编号设置的是负数, 尽管 C 标准允许我们使用负数作为索引,但是我们这么做终究是不安全的.

所以我们把 `X` 宏重写为`[-(id)]=str,` 使用`()` 保护`id`.

但是在使用的时候, 我们希望的体验是直接在索引中输入输入我们定义的枚举类型, 而不是我们输入枚举类型在手动反转为正数.

```c
#define ERR_MSG(x) errorMessage[-x]
```

使用这个宏来转化, 我们的使用效果就如同下面一样.

```c
printf("Error is %s", ERR_MSG(ERR_NO_MEM));
```

生成的常量列表如下

```c
static const char* ErrorMessages[] = {
  [-(0)]  = "Operation Successful",
  [-(-1)] = "Null pointer Detected",
  [-(-2)] = "Out of Memory",
  [-(-3)] = "I/O Device Error",
  [-(-4)] = "Connection Timeout",
};
```

## 2.4 使用: case 语句匹配

一个常见的需求是我们需要使用 `switch` 语句匹配我们的结构体, 我们可以使用 X 宏来批量生成对应的语句块.

```c
#define X(name, id, str)\
case id:\
	printf("Caught Error [%d]: %s\n", id, str); \
	break;
void handle_error(int code){
	switch(code){
		ERROR_TABLE
		default:
		   printf("Unknown error code: %d\n", code);
		break;
	}
}
#undef X
```

这个就非常有意思了, 我们在一个函数中需要一个语句, 我们把这个语句在上面定义好, 然后使用这个 X 宏包裹会用到的部分, 然后我们就可以使用宏表来生成我们需要的宏了.

输出如下

```c
void handle_error(int code){
  switch(code){
    case 0:
      printf("Caught Error [%d]: %s\n", 0, "Operation Successful");
      break;
    case -1:
      printf("Caught Error [%d]: %s\n", -1, "Null pointer Detected");
      break;
    case -2:
      printf("Caught Error [%d]: %s\n", -2, "Out of Memory");
      break;
    case -3:
      printf("Caught Error [%d]: %s\n", -3, "I/O Device Error");
      break;
    case -4:
      printf("Caught Error [%d]: %s\n", -4, "Connection Timeout");
      break;
    default:
      printf("Unknown error code: %d\n", code);
      break;
  }
}
```

## 2.5 使用: main 函数

```c
int main(void){
  ErrorCode e1 = ERR_NO_MEM;
  ErrorCode e2 = ERR_IO;

  printf("Error -2 means: %s\n", ErrorMessages[-e1]);
  printf("Error -3 means: %s\n", ErrorMessages[-e2]);

  handle_error(ERR_TIMEOUT);
  handle_error(999);
  return 0;
}
```

一个简单的使用的例子

# 3 本质

本质在于利用了一个宏来生成大量的结构相似的代码, 我们可以理解宏表为一个**结构体**保存了会改变的信息, 而 X 宏则是我们需要生成的**代码片段**.

也就是把宏表当作**变量**, 把 X 宏当作**语句**在编译期写了代码.
