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
    var hearts = document.querySelectorAll('.heart');
    if (!hearts.length) return;
    hearts.forEach(function(heart) {
      heart.classList.remove('heartAnimation');
      void heart.offsetWidth;
      heart.classList.add('heartAnimation');
      setTimeout(function(){
        heart.classList.remove('heartAnimation');
      },800);
    });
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
    var fields = value ? value.split("|").map(function(field) {
      return field.trim();
    }).filter(function(field) {
      return field !== "";
    }) : [];

    if (liked) {
      if (fields.indexOf("like") === -1) fields.push("like");
      localStorage.setItem(location.pathname, fields.join(" | "));
    } else {
      fields = fields.filter(function(field) {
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
    var hearts = document.querySelectorAll('.heart');
    hearts.forEach(function(heart) {
      if (liked) {
        heart.classList.add('liked');
      } else {
        heart.classList.remove('liked');
        heart.classList.remove('heartAnimation');
      }
    });
  }
  function updateZanText(num) {
    var els = document.querySelectorAll('#zan_text');
    els.forEach(function(el) {
      el.innerHTML = num;
    });
  }
  function sendGAEvent() {
    if (BLOG_LIKE_CONFIG.GoogleAnalytics && typeof window.gtag === 'function') {
      gtag('event', BLOG_LIKE_CONFIG.GAEventAction || 'Like', {
        'event_category': BLOG_LIKE_CONFIG.GAEventCategory || 'Engagement',
        'event_label': window.url
      });
    }
  }