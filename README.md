# Blog-Like

## 服务端部署

### 1. 使用Cloudflare做后端

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/2010HCY/PageMeter)

点击上方按钮一键部署后端，然后绑定自定义域（自带的workers.dev在中国大陆访问不稳定），部署好后默认路由是`/api/like`。该后端同时包括 [PageMeter](https://github.com/2010HCY/PageMeter) 的访问量统计 API 功能。

部署好后在设置里添加 D1 数据库绑定，然后在数据库控制台输入以下内容初始化数据库

```
CREATE TABLE IF NOT EXISTS Post (
    Url TEXT PRIMARY KEY,
    VisitCount INTEGER NOT NULL DEFAULT 0,
    VisitorCount INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS Site (
    Domain TEXT PRIMARY KEY,
    VisitCount INTEGER NOT NULL DEFAULT 0,
    VisitorCount INTEGER NOT NULL DEFAULT 0,
    Likes INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS Likes (
    Url TEXT PRIMARY KEY,
    Likes INTEGER NOT NULL DEFAULT 0
);
```

如需限制跨域访问，可在 Worker 设置中添加名为 `CORS` 的环境变量。值可用逗号或空格分隔多个域名，也支持 `*.example.com` 形式的通配子域名；设置为 `*` 或不设置该变量时允许所有来源。例如：

```
example.nat, *.example.com
```

如需自定义 Worker 的 API 路径，可添加以下环境变量自定义：

| 变量 | 默认值 |
| ---- | ------ |
| `LikeAPI` | `/api/like` |
| `VisitorCountAPI` | `/api/visitor-count` |

Worker 会按请求路径与变量区分点赞和访问统计请求。未设置变量使用默认路径 `/api/like` `/api/visitor-count`。

### 2. 使用PHP做后端

[PHP部署教程](./Backends/PHP/README.md)

### 3. 使用OpenResty后端

[OpenResty部署教程](./Backends/OpenResty/README.md)

### 4. 使用Leancloud做后端

使用leancloud储存点赞数据需要提前注册好[**leancloud**账号](https://www.leancloud.com/)，只需要邮箱即可注册，无需绑定信用卡之类的，注册即用（中国大陆版要备案）。注册后获取 Leancloud ID、Key 稍后使用

## 前端部署

### npm一键部署

> 适用于Hexo博客

在博客根目录粘贴以下命令一键安装

```
npm install hexo-blog-like --save
```

安装好后在博客根目录的_config.yml添加以下配置项（不是主题配置文件）：

```
Blog-Like:
    enable: true                   #是否启用插件
    Backend: Self                  #选择后端类型，填写 Self | Leancloud，默认 Self
    ServerURL:                     #若后端选择 Self 自部署后端，在这里填写地址，可以使用 /api/like 这样的相对路径，也可使用 https://example.com/api/like 这样的完整URL路径（包括协议头）
    AppID:                         #如果你使用 Leancloud ，需在此填你的Leancloud ID
    AppKEY:                        #如果你使用 Leancloud ，需在此填你的Leancloud KEY
    GoogleAnalytics: false         #是否向谷歌分析发送点赞事件，默认关闭
    GAEventCategory: Engagement    #点赞事件类别，默认Engagement
    GAEventAction: Like            #事件名称，默认Like
```

完事后在你希望出现点赞按钮的位置插入如下代码块（可以写在模板文件中或者文章 MD 文件里），然后`hexo clean && hexo g && hexo s`启动博客即可使用

```
<div id="zan" class="clearfix">
    <div class="heart" onclick="goodplus(url, flag)"></div>
    <br>
    <div id="zan_text"></div>
</div>
```

<img src="/images/效果展示.gif" style="zoom:80%;" />

对你有帮助的话给我个Starred吧

[![Star this project on GitHub](https://img.shields.io/github/stars/2010HCY/Blog-Like.svg?style=social)](https://github.com/2010HCY/Blog-Like)

### 手动部署

下载项目根目录下的三个文件`zan.js`、`zan.css`、`zan.png`，手动配置JS文件头的配置项、CSS中的图片路径

zan.js需要改的地方：

```
// === 配置项 BEGIN ===
var BLOG_LIKE_CONFIG = {
    enable: true,
    Backend: "Self",                 // Self | Leancloud
    ServerURL: "",                   // 自部署后端地址
    AppID: "",                       // Leancloud AppID
    AppKEY: "",                      // Leancloud AppKEY
    GoogleAnalytics: false,          // 是否启用谷歌分析事件追踪，默认关闭
    GAEventCategory: "Engagement",   // 事件类别，默认Engagement
    GAEventAction: "Like"            // 事件操作名称，默认Like
};
// === 配置项 END ===
```

zan.css需要改的地方：

```
#zan .heart {
    background: url(zan.png);   /* 把zan.png修改成实际图片路径或图床URL */
    background-position: left;
    background-repeat: no-repeat;
    height: 100px;
    width: 100px;
    background-size: 2900%;
    float: left;
    display: inline-block;
    position: relative;
    left: 0;
    top: 0;
    z-index: 0;
}
```

然后在HTML页面`<body>`标签后`</body>`前引入JS、CSS

```
<script type="text/javascript" src="js/zan.js" ></script>
<link rel="stylesheet" href="css/zan.css" />
```

如果你是用 Leancloud 作为后端，需要一并下载项目根目录下的 `av-min.js` 然后将其放置在网站根目录下的 `/Blog-Like/av-min.js`，你也可以修改zan.js末尾的将 `s.src = "/Blog-Like/av-min.js";` 改为别的路径

```
// =============== 主入口 ===============
if (BLOG_LIKE_CONFIG.Backend === "Leancloud") {
    var s = document.createElement('script');
    s.src = "/Blog-Like/av-min.js";       // 可改为别的路径
    s.onload = mainLeancloud;
    s.onerror = function () {
        showAlert("LeanCloud SDK 文件加载失败，请检查 av-min.js 是否存在且未损坏！");
        console.error("LeanCloud SDK 加载失败");
    };
    document.head.appendChild(s);
} else if (BLOG_LIKE_CONFIG.Backend === "Self") {
    mainSelf();
} else {
    console.error("不支持的点赞后端：" + BLOG_LIKE_CONFIG.Backend);
}
```