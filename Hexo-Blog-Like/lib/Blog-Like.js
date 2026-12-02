const fs = require('fs');
const path = require('path');

hexo.on('generateAfter', function() {
  const cfg = hexo.config['Blog-Like'] || {};
  if (!cfg.enable) {
    hexo.log.info('Blog-Likes插件已禁用');
    return;
  }

  // 校验配置项
  let backendType = cfg.Backend || 'Self';
  let serverURL = cfg.ServerURL ? cfg.ServerURL.replace(/\/$/, '') : '';
  if (backendType !== 'Self' && backendType !== 'Leancloud') {
    hexo.log.error('Backend 正确值应为 Self or Leancloud');
    process.exit(1);
  }
  if (backendType === "Leancloud" && (!cfg.AppID || !cfg.AppKEY)) {
    hexo.log.error('Leancloud密钥未配置');
    process.exit(1);
  }
  if (backendType === "Self" && !serverURL) {
    hexo.log.error('自部署后端地址未配置');
    process.exit(1);
  }

  let jsConfig = {
    enable: (cfg.enable !== false),
    Backend: backendType,
    ServerURL: serverURL,
    AppID: cfg.AppID || "",
    AppKEY: cfg.AppKEY || "",
    GoogleAnalytics: (typeof cfg.GoogleAnalytics === 'undefined' ? false : cfg.GoogleAnalytics),
    GAEventCategory: cfg.GAEventCategory || "Engagement",
    GAEventAction: cfg.GAEventAction || "Like"
  };

  // 复制静态资源
  const publicBlogLikePath = path.join(hexo.public_dir, 'Blog-Like');
  if (!fs.existsSync(publicBlogLikePath)) fs.mkdirSync(publicBlogLikePath, { recursive: true });
  const assetBase = path.join(__dirname, '..', 'assets');
  fs.copyFileSync(path.join(assetBase, 'style.css'), path.join(publicBlogLikePath, 'style.css'));
  fs.copyFileSync(path.join(assetBase, 'zan.png'),   path.join(publicBlogLikePath, 'zan.png'));
  // 若设置LeanCloud为后端则复制SDK
  if (backendType === "Leancloud") {
    fs.copyFileSync(path.join(assetBase, 'av-min.js'), path.join(publicBlogLikePath, 'av-min.js'));
  }

  const configStr = JSON.stringify(jsConfig, null, 2);
  const jsLibPath = path.join(__dirname, 'js');
  const commonUtils = fs.readFileSync(path.join(jsLibPath, 'Common.js'), 'utf-8');         // 通用弹窗和工具
  const selfMain = fs.readFileSync(path.join(jsLibPath, 'Self.js'), 'utf-8');              // 自部署
  const leancloudMain = fs.readFileSync(path.join(jsLibPath, 'Leancloud.js'), 'utf-8');    // Leancloud
  let mainJS = '(function(){\n  var BLOG_LIKE_CONFIG = ' + configStr + ';\n' + commonUtils + '\n';

  if (backendType === 'Leancloud') {
    mainJS += leancloudMain + `
  var s = document.createElement('script');
  s.src = "/Blog-Like/av-min.js";
  s.onload = mainLeancloud;
  s.onerror = function() {
    showAlert("LeanCloud SDK 文件加载失败，请检查 av-min.js 是否存在且未损坏");
    console.error("LeanCloud SDK 加载失败: /Blog-Like/av-min.js");
  };
  document.head.appendChild(s);
`;
  } else {
    mainJS += selfMain + '\n  mainSelf();\n';
  }

  mainJS += '})();\n';

  fs.writeFileSync(path.join(publicBlogLikePath, 'Blog-Like.js'), mainJS, 'utf-8');
  hexo.log.info('Blog-Likes OK!');
});

hexo.extend.injector.register('head_end', function() {
  return `<link rel="stylesheet" href="/Blog-Like/style.css">\n<script src="/Blog-Like/Blog-Like.js"></script>`;
}, 'default');
