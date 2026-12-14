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

  /* 4. Progressive-enhancement table sorting (e.g., 51-jurisdiction directory) */
  var sortableContainers = document.querySelectorAll('[data-sortable-table="true"]');
  for (var s = 0; s < sortableContainers.length; s++) {
    (function (container) {
      var table = container.querySelector("table");
      if (!table || !table.tHead || !table.tBodies || table.tBodies.length === 0) return;
      var headers = table.tHead.querySelectorAll("th");
      var tbody = table.tBodies[0];

      function parseCellValue(cell, colIdx) {
        var text = (cell ? cell.textContent : "").trim();
        if (colIdx === 1) {
          var matchNum = text.match(/(\d[\d,]*)/);
          return matchNum ? parseInt(matchNum[1].replace(/,/g, ""), 10) : -1;
        }
        if (colIdx === 2) {
          var yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
          if (yearMatch) return "1_" + yearMatch[1] + "_" + text.toLowerCase();
          if (/state published/i.test(text)) return "2_0000_" + text.toLowerCase();
          return "3_0000_" + text.toLowerCase();
        }
        return text.toLowerCase();
      }

      for (var h = 0; h < headers.length; h++) {
        (function (th, colIdx) {
          var label = th.textContent.trim();
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sort-btn";
          btn.innerHTML =
            '<span></span><span class="sort-indicator" aria-hidden="true">&#8597;</span>';
          btn.firstChild.textContent = label;
          th.textContent = "";
          th.appendChild(btn);
          th.setAttribute("aria-sort", "none");

          btn.addEventListener("click", function () {
            var current = th.getAttribute("aria-sort");
            var nextDir = current === "ascending" ? "descending" : "ascending";
            for (var x = 0; x < headers.length; x++) {
              headers[x].setAttribute("aria-sort", "none");
              var ind = headers[x].querySelector(".sort-indicator");
              if (ind) ind.innerHTML = "&#8597;";
            }
            th.setAttribute("aria-sort", nextDir);
            var activeInd = th.querySelector(".sort-indicator");
            if (activeInd) activeInd.innerHTML = nextDir === "ascending" ? "&#8593;" : "&#8595;";

            var rows = Array.prototype.slice.call(tbody.rows);
            rows.sort(function (a, b) {
              var va = parseCellValue(a.cells[colIdx], colIdx);
              var vb = parseCellValue(b.cells[colIdx], colIdx);
              var cmp = 0;
              if (typeof va === "number" && typeof vb === "number") {
                cmp = va - vb;
              } else {
                cmp = String(va).localeCompare(String(vb));
              }
              return nextDir === "ascending" ? cmp : -cmp;
            });

            for (var r = 0; r < rows.length; r++) {
              tbody.appendChild(rows[r]);
            }
          });
        })(headers[h], h);
      }
    })(sortableContainers[s]);
  }
})();
