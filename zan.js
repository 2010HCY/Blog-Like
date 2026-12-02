(function () {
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
    if (!BLOG_LIKE_CONFIG.enable) return;

    var alertBox = null;
    var alertTimer = null;
    function showAlert(msg) {
        if (!alertBox) {
            alertBox = document.createElement("div");
            alertBox.style.position = "fixed";
            alertBox.style.top = "20%";
            alertBox.style.left = "50%";
            alertBox.style.transform = "translate(-50%, -50%)";
            alertBox.style.backgroundColor = "rgba(0, 0, 0, 0.85)";
            alertBox.style.color = "white";
            alertBox.style.padding = "15px 30px";
            alertBox.style.borderRadius = "8px";
            alertBox.style.zIndex = "1000";
            alertBox.style.fontSize = "16px";
            alertBox.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.2)";
            document.body.appendChild(alertBox);
        }
        alertBox.innerText = msg;
        if (alertTimer) clearTimeout(alertTimer);
        alertTimer = setTimeout(function () {
            if (alertBox && alertBox.parentNode) {
                alertBox.parentNode.removeChild(alertBox);
            }
            alertBox = null;
            alertTimer = null;
        }, 1800);
    }
    function heartAnimation() {
        var heart = document.querySelector('.heart');
        if (!heart) return;
        heart.classList.remove('heartAnimation');
        void heart.offsetWidth;
        heart.classList.add('heartAnimation');
        setTimeout(function () {
            heart.classList.remove('heartAnimation');
        }, 800);
    }

    function getVisitorLiked() {
        var value = localStorage.getItem(location.pathname);
        if (value === null) return false;
        var fields = value.split("|");
        for (var i = 0; i < fields.length; i++) {
            if (fields[i].trim() === "like") return true;
        }
        return false;
    }

    function setVisitorLiked(liked) {
        var value = localStorage.getItem(location.pathname);
        var fields = value ? value.split("|").map(function (field) {
            return field.trim();
        }).filter(function (field) {
            return field !== "";
        }) : [];

        if (liked) {
            if (fields.indexOf("like") === -1) fields.push("like");
            localStorage.setItem(location.pathname, fields.join(" | "));
        } else {
            fields = fields.filter(function (field) {
                return field !== "like";
            });
            if (fields.length) {
                localStorage.setItem(location.pathname, fields.join(" | "));
            } else {
                localStorage.removeItem(location.pathname);
            }
        }
    }

    function setHeartLiked(liked) {
        var heart = document.querySelector('.heart');
        if (!heart) return;
        if (liked) {
            heart.classList.add('liked');
        } else {
            heart.classList.remove('liked');
            heart.classList.remove('heartAnimation');
        }
    }

    function updateZanText(num) {
        var el = document.getElementById("zan_text");
        if (el) el.innerHTML = num;
    }

    function sendGAEvent() {
        if (BLOG_LIKE_CONFIG.GoogleAnalytics && typeof window.gtag === 'function') {
            gtag('event', BLOG_LIKE_CONFIG.GAEventAction || 'Like', {
                'event_category': BLOG_LIKE_CONFIG.GAEventCategory || 'Engagement',
                'event_label': window.url
            });
        }
    }

    // =============== 自部署后端 ===============
    function mainSelf() {
        window.flag = 0;
        window.url = location.host + location.pathname;
        var url = window.url;
        var flag = window.flag;
        var isRequesting = false;

        function getSelfApiUrl() {
            var backend = BLOG_LIKE_CONFIG.ServerURL;
            if (!backend) return null;
            return /^https?:\/\//.test(backend) ? backend.replace(/\/$/, '') : backend;
        }

        function selfLike(delta, done) {
            var apiUrl = getSelfApiUrl();
            if (!apiUrl) {
                showAlert("自部署后端未配置");
                console.error('自部署后端地址未配置！');
                if (done) done();
                return;
            }

            var bodyData = {
                Url: url,
                Add: delta
            };

            var xhr = new XMLHttpRequest();
            xhr.open("POST", apiUrl, true);
            xhr.setRequestHeader("Content-Type", "application/json");
            xhr.onreadystatechange = function () {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        try {
                            var response = JSON.parse(xhr.responseText);
                            if (typeof response.likes !== "undefined") {
                                updateZanText(response.likes);
                                if (delta > 0) {
                                    setVisitorLiked(true);
                                    setHeartLiked(true);
                                    heartAnimation();
                                    showAlert("点赞成功");
                                } else if (delta < 0) {
                                    setVisitorLiked(false);
                                    setHeartLiked(false);
                                    showAlert("取消点赞");
                                }
                            } else {
                                showAlert("后端请求失败,请稍后再试");
                            }
                        } catch (e) {
                            showAlert("解析 JSON 失败");
                            console.error("解析自部署后端返回失败：", e);
                        }
                    } else {
                        showAlert("请求失败, 状态码: " + xhr.status);
                    }
                    if (done) done();
                }
            };
            xhr.send(JSON.stringify(bodyData));
        }

        function likeBackend(delta, done) {
            selfLike(delta, done);
        }

        window.goodplus = function (u, f) {
            if (isRequesting) return;
            var targetLiked = !getVisitorLiked();
            var delta = targetLiked ? 1 : -1;
            if (targetLiked) sendGAEvent();
            isRequesting = true;
            likeBackend(delta, function () {
                isRequesting = false;
            });
        };

        document.addEventListener('DOMContentLoaded', function () {
            setHeartLiked(getVisitorLiked());
            likeBackend(0);
        });
    }

    // =============== LeanCloud 后端 ===============
    function mainLeancloud() {
        window.flag = 0;
        window.url = location.host + location.pathname;
        var url = window.url;
        var isRequesting = false;

        function initLeanCloud() {
            if (!BLOG_LIKE_CONFIG.AppID || !BLOG_LIKE_CONFIG.AppKEY) {
                showAlert("LeanCloud 配置不完整");
                console.error("LeanCloud 密钥未配置！");
                return false;
            }
            try {
                AV.init({
                    appId: BLOG_LIKE_CONFIG.AppID,
                    appKey: BLOG_LIKE_CONFIG.AppKEY
                });
            } catch (e) {
                showAlert("LeanCloud 初始化失败");
                console.error("LeanCloud 初始化失败：", e);
                return false;
            }
            return true;
        }

        function leanCloudLike(delta, done) {
            if (!initLeanCloud()) {
                if (done) done();
                return;
            }

            var Zan = AV.Object.extend("Zan");
            var query = new AV.Query("Zan");
            query.equalTo("url", url);
            query.find().then(function (results) {
                var zan = results.length ? results[0] : new Zan();
                var currentLikes = zan.get("views") || 0;
                var nextLikes = Math.max(0, currentLikes + delta);
                zan.set("url", url);
                zan.set("views", nextLikes);
                return zan.save().then(function () {
                    updateZanText(nextLikes);
                    if (delta > 0) {
                        setVisitorLiked(true);
                        setHeartLiked(true);
                        heartAnimation();
                        showAlert("点赞成功");
                    } else if (delta < 0) {
                        setVisitorLiked(false);
                        setHeartLiked(false);
                        showAlert("取消点赞");
                    }
                    if (done) done();
                });
            }).catch(function (error) {
                showAlert("LeanCloud 失败: " + (error.message || error));
                console.error("查询或保存出错：", error);
                if (done) done();
            });
        }

        window.goodplus = function () {
            if (isRequesting) return;
            var targetLiked = !getVisitorLiked();
            var delta = targetLiked ? 1 : -1;
            if (targetLiked) sendGAEvent();
            isRequesting = true;
            leanCloudLike(delta, function () {
                isRequesting = false;
            });
        };

        document.addEventListener("DOMContentLoaded", function () {
            setHeartLiked(getVisitorLiked());
            leanCloudLike(0);
        });
    }

    // =============== 主入口 ===============
    if (BLOG_LIKE_CONFIG.Backend === "Leancloud") {
        var s = document.createElement('script');
        s.src = "/Blog-Like/av-min.js";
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
})();