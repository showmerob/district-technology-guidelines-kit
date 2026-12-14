/* District Technology Guidelines Kit - Progressive Enhancement Script
 * All core navigation, reading, and printing work without JavaScript.
 */
(function () {
  "use strict";

  /* 1. Print buttons */
  var printButtons = document.querySelectorAll("[data-print]");
  for (var i = 0; i < printButtons.length; i++) {
    printButtons[i].addEventListener("click", function () {
      window.print();
    });
  }

  /* 2. Close mobile navigation <details> when a link inside it is clicked */
  var mobileNav = document.querySelector(".mobile-nav-details");
  if (mobileNav) {
    mobileNav.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest("a")) {
        mobileNav.removeAttribute("open");
      }
    });
  }

  /* 3. Highlight active heading in the on-page table of contents */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".page-toc-link[href^='#']")
  );
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    var headingMap = [];
    for (var j = 0; j < tocLinks.length; j++) {
      var id = tocLinks[j].getAttribute("href").slice(1);
      var heading = document.getElementById(id);
      if (heading) {
        headingMap.push({ heading: heading, link: tocLinks[j] });
      }
    }

    if (headingMap.length > 0) {
      var setActive = function (activeLink) {
        for (var k = 0; k < tocLinks.length; k++) {
          if (tocLinks[k] === activeLink) {
            tocLinks[k].classList.add("is-active");
          } else {
            tocLinks[k].classList.remove("is-active");
          }
        }
      };

      var observer = new IntersectionObserver(
        function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (entries[e].isIntersecting) {
              for (var m = 0; m < headingMap.length; m++) {
                if (headingMap[m].heading === entries[e].target) {
                  setActive(headingMap[m].link);
                  break;
                }
              }
            }
          }
        },
        {
          rootMargin: "-80px 0px -70% 0px",
          threshold: 0
        }
      );

      for (var n = 0; n < headingMap.length; n++) {
        observer.observe(headingMap[n].heading);
      }
    }
  }
})();
