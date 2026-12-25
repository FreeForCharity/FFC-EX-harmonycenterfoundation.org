// Search results for the static copy, in the same order and with the same cards
// as the WordPress search it replaces.
;(function () {
  'use strict'
  var PER_PAGE = 10
  var STOP =
    ' about an are as at be by com for from how in is it of on or that the this to was what when where who will with www '
  var params = new URLSearchParams(location.search)
  var query = params.get('s') || ''
  var clean = query.toLowerCase().trim()

  function terms(q) {
    if (!q) return []
    var out = []
    q.replace(/"([^"]+)"|[^\s",+]+/g, function (word, quoted) {
      var w = (quoted || word).trim()
      if (w && (quoted || (w.length > 1 && STOP.indexOf(' ' + w + ' ') < 0))) out.push(w)
      return ''
    })
    // WordPress falls back to the whole phrase when only common words are left.
    return out.length ? out : [q]
  }

  var words = terms(clean)
  var phrase = clean.replace(/"/g, '')

  function rank(item) {
    var title = item.t.toLowerCase()
    var hits = words.filter(function (w) {
      return title.indexOf(w) >= 0
    }).length
    if (words.length < 2) return hits ? 0 : 1
    if (title.indexOf(phrase) >= 0) return 1
    if (hits === words.length) return 2
    if (hits) return 3
    return item.x.toLowerCase().indexOf(phrase) >= 0 ? 5 : 6
  }

  function escape(text) {
    var el = document.createElement('i')
    el.textContent = text
    return el.innerHTML.replace(/"/g, '&quot;')
  }

  // The list is already newest first, and sorting keeps that order within a rank.
  var found = window.ffcSearchItems.filter(function (item) {
    var all = (item.t + ' ' + item.x).toLowerCase()
    return words.every(function (w) {
      return all.indexOf(w) >= 0
    })
  })
  if (clean) {
    found = found
      .map(function (item, i) {
        return { item: item, r: rank(item), i: i }
      })
      .sort(function (a, b) {
        return a.r - b.r || a.i - b.i
      })
      .map(function (x) {
        return x.item
      })
  }

  var pages = Math.ceil(found.length / PER_PAGE)
  var page = Math.min(Math.max(parseInt(params.get('page'), 10) || 1, 1), pages || 1)

  function link(n, text, extra) {
    return (
      '<a class="' +
      (extra || '') +
      'page-numbers" href="?s=' +
      encodeURIComponent(query) +
      (n > 1 ? '&amp;page=' + n : '') +
      '">' +
      text +
      '</a>\n'
    )
  }
  function pagination() {
    if (pages < 2) return ''
    var out = page > 1 ? link(page - 1, 'Previous', 'prev ') : ''
    for (var n = 1; n <= pages; n++)
      out +=
        n === page
          ? '<span aria-current="page" class="page-numbers current">' + n + '</span>\n'
          : link(n, n)
    if (page < pages) out += link(page + 1, 'Next', 'next ')
    return (
      '<nav class="navigation pagination" aria-label="Posts pagination">' +
      '<h2 class="screen-reader-text">Posts pagination</h2><div class="nav-links">' +
      out +
      '</div></nav>'
    )
  }

  var box = document.getElementById('ffc-search-results')
  box.innerHTML = found.length
    ? '<header class="page-header"><h4 class="page-title">Search Results for: <span>' +
      escape(query) +
      '</span></h4></header>' +
      found
        .slice((page - 1) * PER_PAGE, page * PER_PAGE)
        .map(function (item) {
          return item.h
        })
        .join('\n') +
      pagination()
    : '<section class="no-results not-found"><header class="page-header"><h2 class="page-title">Nothing Found</h2>' +
      '</header><div class="page-content"><p>Sorry, but nothing matched your search terms. Please try again with ' +
      'some different keywords.</p><form method="get" class="search-from" action="./">' +
      '<div class="form-group mx-sm-1 mb-2 search-div"><input type="search" class="search-field form-control" ' +
      'placeholder="Search &hellip;" value="' +
      escape(query) +
      '" name="s" aria-label="Search"></div><input type="submit" class="search-submit btn btn-primary mb-2" ' +
      'value="Search"></form></div></section>'
  if (!found.length) document.body.classList.replace('search-results', 'search-no-results')
  var field = document.getElementById('wp-block-search__input-1')
  if (field) field.value = query
  document.title = query + ' - Harmony Center Foundation'
})()
