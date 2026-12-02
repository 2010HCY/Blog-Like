## 部署教程

你可以使用Cloudflare或leancloud作为后端储存点赞数据

使用Cloudflare储存点赞数据后端一键部署：

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/2010HCY/Blog-Likes-Backend)


使用leancloud储存点赞数据需要提前注册好[**leancloud**账号](https://www.leancloud.com/)，只需要邮箱即可注册，无需绑定信用卡之类的，注册即用（中国大陆版要备案）。注册后获取 Leancloud ID、Key 稍后使用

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

对你有帮助的话给我个Starred吧

[![Star this project on GitHub](https://img.shields.io/github/stars/2010HCY/Blog-Like.svg?style=social)](https://github.com/2010HCY/Blog-Like)