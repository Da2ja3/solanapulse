/* SolanaPulse - Solana ecosystem analytics from live CoinGecko data.
   Static site, no build step. Every number on screen comes from the
   CoinGecko public API; the digest is written from those numbers only. */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var API = (params.get("apiBase") || "https://api.coingecko.com/api/v3").replace(/\/$/, "");

  var state = {
    markets: [],
    globalData: null,
    trending: null,
    solDetail: null,
    chartToken: "solana",
    chartDays: 7,
    chartPoints: [],
    chartName: "Solana (SOL)",
  };

  /* ---- Token classification (SolanaPulse's own grouping) ---- */
  var STABLE_IDS = new Set([
    "tether", "usd-coin", "usds", "dai", "paypal-usd", "ethena-usde",
    "first-digital-usd", "true-usd", "frax", "usd1-wlfi", "usdd", "binance-usd",
    "global-dollar", "usdgo", "sofiusd", "ethena-staked-usde", "euro-coin",
    "open-usd", "usdtb", "re-protocol-reusd", "apxusd", "usx", "susdai",
    "syrupusdc", "payfi-strategy-token-usdc", "hastra-wrapped-ylds",
  ]);
  var GROUP_MAP = {
    "solana": "SOL",
    "jito-staked-sol": "Liquid staking", "marinade-staked-sol": "Liquid staking",
    "binance-staked-sol": "Liquid staking", "lido-staked-sol": "Liquid staking",
    "blaze-staked-sol": "Liquid staking", "sanctum-infinity": "Liquid staking",
    "drift-staked-sol": "Liquid staking", "jupiter-staked-sol": "Liquid staking",
    "dfdv-staked-sol": "Liquid staking",
    "dogwifcoin": "Meme coins", "bonk": "Meme coins", "popcat": "Meme coins",
    "pudgy-penguins": "Meme coins", "myro": "Meme coins", "book-of-meme": "Meme coins",
    "ponke": "Meme coins", "gigachad": "Meme coins", "goatseus-maximus": "Meme coins",
    "ai16z": "Meme coins", "fartcoin": "Meme coins", "official-trump": "Meme coins",
    "melania-meme": "Meme coins", "michi": "Meme coins", "retardio": "Meme coins",
    "sloth": "Meme coins", "spx6900": "Meme coins",
    "jupiter-exchange-solana": "DeFi", "raydium": "DeFi", "orca": "DeFi",
    "drift-protocol": "DeFi", "kamino": "DeFi", "marinade": "DeFi",
    "meteora": "DeFi", "parcl": "DeFi", "marginfi": "DeFi", "solend": "DeFi",
    "sanctum": "DeFi",
    "aave": "DeFi", "ethena": "DeFi", "pump-fun": "DeFi",
    "jupiter-perpetuals-liquidity-provider-token": "DeFi", "jito": "DeFi",
    "pancakeswap-token": "DeFi", "olympus": "DeFi", "world-liberty-financial": "DeFi",
    "stepn": "Gaming & NFTs", "star-atlas": "Gaming & NFTs", "aurory": "Gaming & NFTs",
    "tensor": "Gaming & NFTs", "magic-eden": "Gaming & NFTs", "saga": "Gaming & NFTs",
    "chainlink": "Infrastructure", "pyth-network": "Infrastructure",
    "wormhole": "Infrastructure", "helium": "Infrastructure",
    "render-token": "Infrastructure", "the-graph": "Infrastructure",
    "arweave": "Infrastructure", "helium-mobile": "Infrastructure",
    "gatechain-token": "Infrastructure", "injective-protocol": "Infrastructure",
    "starknet": "Infrastructure", "grass": "Infrastructure",
    "wrapped-bitcoin": "Wrapped assets", "coinbase-wrapped-btc": "Wrapped assets",
    "wrapped-solana": "Wrapped assets", "ignition-fbtc": "Wrapped assets",
    "solv-btc": "Wrapped assets", "lombard-staked-btc": "Wrapped assets",
    "gate-wrapped-btc": "Wrapped assets",
    "pax-gold": "Tokenised assets",
    "blackrock-usd-institutional-digital-liquidity-fund": "Tokenised assets",
    "superstate-short-duration-us-government-securities-fund-ustb": "Tokenised assets",
    "janus-henderson-anemoy-aaa-clo-fund": "Tokenised assets",
    "ondo-us-dollar-yield": "Tokenised assets", "hashnote-usyc": "Tokenised assets",
    "ousg": "Tokenised assets", "onyc": "Tokenised assets",
  };
  var GROUP_ORDER = ["SOL", "DeFi", "Wrapped assets", "Tokenised assets", "Meme coins", "Liquid staking", "Gaming & NFTs", "Infrastructure", "Other"];

  function isStable(c) {
    return STABLE_IDS.has(c.id) ||
      /stable|usd[dtc]?$|pegged/i.test(c.symbol || "") && /usd|dollar|stable/i.test(c.name || "");
  }
  function groupOf(c) {
    if (isStable(c)) return "Stablecoins";
    return GROUP_MAP[c.id] || "Other";
  }

  /* ---- Formatting ---- */
  function fmtMoney(n) {
    if (n == null || isNaN(n)) return "-";
    var abs = Math.abs(n);
    if (abs >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
    if (abs >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (abs >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (abs >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return "$" + n.toFixed(2);
  }
  function fmtPrice(n) {
    if (n == null || isNaN(n)) return "-";
    if (n >= 1000) return "$" + n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
    if (n >= 1) return "$" + n.toFixed(2);
    return "$" + n.toFixed(4);
  }
  function fmtPct(n, signed) {
    if (n == null || isNaN(n)) return "-";
    var s = (signed && n > 0 ? "+" : "") + n.toFixed(2) + "%";
    return s;
  }
  function pctClass(n) { return n == null ? "" : (n >= 0 ? "up" : "down"); }
  function fmtDate(ts) {
    return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }
  function fmtDateTime(ts) {
    return new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---- Fetching ---- */
  function get(path) {
    return fetch(API + path, { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("CoinGecko " + r.status + " on " + path);
      return r.json();
    });
  }
  function setPill(text, cls) {
    var pill = document.getElementById("data-pill");
    pill.textContent = text;
    pill.className = "pill" + (cls ? " " + cls : "");
  }

  function loadAll() {
    setPill("Updating from CoinGecko…");
    return Promise.all([
      get("/global"),
      get("/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&page=1&price_change_percentage=24h,7d"),
      get("/search/trending"),
      get("/coins/solana?localization=false&tickers=false&community_data=false&developer_data=false"),
    ]).then(function (res) {
      state.globalData = res[0].data;
      state.markets = res[1];
      state.trending = res[2];
      state.solDetail = res[3];
      renderAll();
      setPill("Live - Data by CoinGecko", "live");
      document.getElementById("last-updated").textContent =
        "Updated " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      return loadChart();
    }).catch(function (err) {
      console.error(err);
      setPill("Data stale - CoinGecko did not answer", "stale");
    });
  }

  /* ---- Rendering ---- */
  function nonStable() { return state.markets.filter(function (c) { return !isStable(c); }); }

  function renderAll() {
    var list = nonStable();
    var sol = state.markets.find(function (c) { return c.id === "solana"; });
    var ecoMcap = list.reduce(function (s, c) { return s + (c.market_cap || 0); }, 0);
    var ecoVol = list.reduce(function (s, c) { return s + (c.total_volume || 0); }, 0);
    var g = state.globalData;

    if (sol) {
      document.getElementById("kpi-sol-price").textContent = fmtPrice(sol.current_price);
      var ch = document.getElementById("kpi-sol-change");
      ch.textContent = fmtPct(sol.price_change_percentage_24h, true) + " in 24h · " +
        fmtPct(sol.price_change_percentage_7d_in_currency, true) + " in 7d";
      ch.className = "kpi-sub " + pctClass(sol.price_change_percentage_24h);
      document.getElementById("kpi-sol-share").textContent =
        ecoMcap ? ((sol.market_cap / ecoMcap) * 100).toFixed(1) + "%" : "-";
    }
    document.getElementById("kpi-eco-mcap").textContent = fmtMoney(ecoMcap);
    document.getElementById("kpi-eco-volume").textContent = fmtMoney(ecoVol);
    if (g) {
      document.getElementById("kpi-global-mcap").textContent = fmtMoney(g.total_market_cap.usd);
      var gc = document.getElementById("kpi-global-change");
      gc.textContent = fmtPct(g.market_cap_change_percentage_24h_usd, true) + " in 24h";
      gc.className = "kpi-sub " + pctClass(g.market_cap_change_percentage_24h_usd);
    }

    renderBreakdown(list);
    renderTable(list.slice(0, 20));
    renderMovers(list);
    renderTrending(list);
    renderSolGlance(sol);
    renderDigest(list, ecoMcap, ecoVol, sol);
    buildChartSelector(list);
  }

  function renderBreakdown(list) {
    var totals = {};
    var stableTotal = 0;
    list.forEach(function (c) {
      var grp = groupOf(c);
      if (grp === "Stablecoins") { stableTotal += c.market_cap || 0; return; }
      totals[grp] = (totals[grp] || 0) + (c.market_cap || 0);
    });
    var total = Object.keys(totals).reduce(function (s, k) { return s + totals[k]; }, 0);
    var rows = GROUP_ORDER.filter(function (k) { return totals[k]; })
      .sort(function (a, b) { return totals[b] - totals[a]; });
    var html = rows.map(function (k) {
      var share = total ? (totals[k] / total) * 100 : 0;
      return '<div class="bar-row"><span class="bar-label">' + esc(k) + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + share.toFixed(1) + '%"></div></div>' +
        '<span class="bar-value">' + fmtMoney(totals[k]) + ' · ' + share.toFixed(1) + '%</span></div>';
    }).join("");
    if (stableTotal > 0) {
      var all = total + stableTotal;
      html += '<div class="bar-row"><span class="bar-label">Stablecoins</span>' +
        '<div class="bar-track"><div class="bar-fill stable" style="width:' + ((stableTotal / all) * 100).toFixed(1) + '%"></div></div>' +
        '<span class="bar-value">' + fmtMoney(stableTotal) + ' (global)</span></div>' +
        '<p class="bar-note">Stablecoin market caps are their full global values as listed by CoinGecko, so they are kept out of the group shares above.</p>';
    }
    document.getElementById("breakdown").innerHTML = html;
  }

  function renderTable(list) {
    document.getElementById("eco-table").innerHTML = list.map(function (c) {
      var sel = c.id === state.chartToken ? ' class="selected"' : "";
      return '<tr data-id="' + esc(c.id) + '"' + sel + '><td>' + (c.market_cap_rank || "-") + "</td>" +
        '<td><span class="token-cell"><img src="' + esc(c.image) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' +
        '<span class="tname">' + esc(c.name) + '</span> <span class="sym">' + esc(c.symbol) + "</span></span></td>" +
        "<td>" + fmtPrice(c.current_price) + "</td>" +
        '<td class="' + pctClass(c.price_change_percentage_24h) + '">' + fmtPct(c.price_change_percentage_24h, true) + "</td>" +
        '<td class="' + pctClass(c.price_change_percentage_7d_in_currency) + '">' + fmtPct(c.price_change_percentage_7d_in_currency, true) + "</td>" +
        "<td>" + fmtMoney(c.total_volume) + "</td>" +
        "<td>" + fmtMoney(c.market_cap) + "</td></tr>";
    }).join("");
    document.querySelectorAll("#eco-table tr").forEach(function (row) {
      row.addEventListener("click", function () { selectToken(row.getAttribute("data-id")); });
    });
  }

  function renderMovers(list) {
    var withChange = list.filter(function (c) { return c.price_change_percentage_24h != null; });
    var gainers = withChange.slice().sort(function (a, b) { return b.price_change_percentage_24h - a.price_change_percentage_24h; }).slice(0, 5);
    var losers = withChange.slice().sort(function (a, b) { return a.price_change_percentage_24h - b.price_change_percentage_24h; }).slice(0, 5);
    function item(c) {
      return '<li data-id="' + esc(c.id) + '"><span>' + esc(c.name) + ' <span class="muted">' + esc(c.symbol.toUpperCase()) + '</span></span>' +
        '<span class="' + pctClass(c.price_change_percentage_24h) + '">' + fmtPct(c.price_change_percentage_24h, true) + "</span></li>";
    }
    document.getElementById("gainers").innerHTML = gainers.map(item).join("");
    document.getElementById("losers").innerHTML = losers.map(item).join("");
    document.querySelectorAll(".mover-list li").forEach(function (li) {
      li.addEventListener("click", function () { selectToken(li.getAttribute("data-id")); });
    });
  }

  function renderTrending(list) {
    var t = state.trending;
    if (!t) { document.getElementById("trending").innerHTML = '<p class="muted">Trending data unavailable.</p>'; return; }
    var ecoIds = new Set(list.map(function (c) { return c.id; }));
    var coins = (t.coins || []).slice(0, 7).map(function (entry) {
      var it = entry.item;
      var inEco = ecoIds.has(it.id);
      var badge = inEco ? '<span class="eco-badge">Solana ecosystem</span>' : "";
      return '<div class="trend-item"><span class="trend-name">' + esc(it.name) + ' (' + esc(it.symbol) + ')</span>' + badge +
        '<div class="trend-meta">Trending rank #' + (it.score + 1) +
        (it.market_cap_rank ? " · Market cap rank #" + it.market_cap_rank : "") + "</div></div>";
    }).join("");
    var cats = (t.categories || []).slice(0, 6).map(function (c) {
      return '<span class="trend-tag">' + esc(c.name) + "</span>";
    }).join("");
    document.getElementById("trending").innerHTML = coins +
      (cats ? '<h3 style="margin-top:1rem">Trending categories</h3><div class="trend-tags">' + cats + "</div>" : "") +
      '<p class="muted small" style="margin-top:0.7rem">Trending searches from CoinGecko. Data by CoinGecko.</p>';
  }

  function renderSolGlance(sol) {
    var d = state.solDetail;
    if (!d || !d.market_data) {
      document.getElementById("sol-glance").innerHTML = '<dt class="muted">SOL detail unavailable.</dt>';
      return;
    }
    var md = d.market_data;
    var ath = md.ath.usd, athChg = md.ath_change_percentage.usd;
    var rows = [
      ["Market cap rank", sol ? "#" + sol.market_cap_rank : "-"],
      ["Circulating supply", md.circulating_supply ? md.circulating_supply.toLocaleString("en-GB", { maximumFractionDigits: 0 }) + " SOL" : "-"],
      ["Total supply", md.total_supply ? md.total_supply.toLocaleString("en-GB", { maximumFractionDigits: 0 }) + " SOL" : "-"],
      ["Max supply", md.max_supply ? md.max_supply.toLocaleString("en-GB") + " SOL" : "No cap"],
      ["All-time high", ath ? fmtPrice(ath) + " (" + fmtDate(md.ath_date.usd) + ")" : "-"],
      ["Distance from all-time high", athChg != null ? fmtPct(athChg, true) : "-"],
      ["All-time low", md.atl.usd ? fmtPrice(md.atl.usd) : "-"],
      ["24h trading volume", sol ? fmtMoney(sol.total_volume) : "-"],
    ];
    document.getElementById("sol-glance").innerHTML = rows.map(function (r) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
    }).join("");
  }

  function renderDigest(list, ecoMcap, ecoVol, sol) {
    var dateEl = document.getElementById("digest-date");
    dateEl.textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (!sol) { document.getElementById("digest").innerHTML = "<p class=\"muted\">Digest unavailable - market data did not load.</p>"; return; }

    var withChange = list.filter(function (c) { return c.price_change_percentage_24h != null; });
    var gainer = withChange.slice().sort(function (a, b) { return b.price_change_percentage_24h - a.price_change_percentage_24h; })[0];
    var loser = withChange.slice().sort(function (a, b) { return a.price_change_percentage_24h - b.price_change_percentage_24h; })[0];
    var volLeader = list.slice().sort(function (a, b) { return (b.total_volume || 0) - (a.total_volume || 0); })[0];
    var solDir = sol.price_change_percentage_24h >= 0 ? "up" : "down";
    var solDir7 = sol.price_change_percentage_7d_in_currency >= 0 ? "up" : "down";
    var g = state.globalData;
    var topTrend = state.trending && state.trending.coins && state.trending.coins[0] ? state.trending.coins[0].item : null;
    var ecoWeighted = list.reduce(function (s, c) { return s + (c.market_cap || 0) * (c.price_change_percentage_24h || 0); }, 0);
    var ecoWeightedBase = list.reduce(function (s, c) { return s + (c.market_cap || 0); }, 0);
    var ecoChg = ecoWeightedBase ? ecoWeighted / ecoWeightedBase : null;

    var lines = [];
    lines.push('<p class="key-line">Solana (SOL) is trading at ' + fmtPrice(sol.current_price) + ", " + solDir + " " +
      Math.abs(sol.price_change_percentage_24h).toFixed(2) + "% over the last 24 hours and " + solDir7 + " " +
      Math.abs(sol.price_change_percentage_7d_in_currency).toFixed(2) + "% over the last 7 days.</p>");
    lines.push("<p>The top 100 Solana ecosystem tokens are worth " + fmtMoney(ecoMcap) +
      " combined, stablecoins excluded, and moved about " + fmtPct(ecoChg, true) +
      " in 24 hours on a market-cap weighted basis. SOL alone is " +
      (ecoMcap ? ((sol.market_cap / ecoMcap) * 100).toFixed(1) : "-") + "% of that total, so the ecosystem still moves with SOL.</p>");
    if (gainer && loser) {
      lines.push("<p>Inside the ecosystem, " + esc(gainer.name) + " leads the day, up " +
        gainer.price_change_percentage_24h.toFixed(2) + "%, while " + esc(loser.name) + " fell the most, down " +
        Math.abs(loser.price_change_percentage_24h).toFixed(2) + "%.</p>");
    }
    if (volLeader) {
      lines.push("<p>Trading is busiest in " + esc(volLeader.name) + ", with " + fmtMoney(volLeader.total_volume) +
        " of volume in 24 hours out of " + fmtMoney(ecoVol) + " across the top 100.</p>");
    }
    if (g) {
      lines.push("<p>For context, the whole crypto market is worth " + fmtMoney(g.total_market_cap.usd) +
        ", " + (g.market_cap_change_percentage_24h_usd >= 0 ? "up " : "down ") +
        Math.abs(g.market_cap_change_percentage_24h_usd).toFixed(2) + "% in 24 hours, with Bitcoin dominance at " +
        (g.market_cap_percentage.btc || 0).toFixed(1) + "%.</p>");
    }
    if (topTrend) {
      lines.push("<p>The most searched coin on CoinGecko right now is " + esc(topTrend.name) + " (" + esc(topTrend.symbol) + ").</p>");
    }
    document.getElementById("digest").innerHTML = lines.join("");
    document.getElementById("digest-sources").innerHTML =
      "<li>SOL price, 24h and 7d change, ecosystem market caps and volumes - <code>GET /coins/markets?category=solana-ecosystem</code></li>" +
      "<li>Global market cap, 24h change and Bitcoin dominance - <code>GET /global</code></li>" +
      "<li>Most searched coin - <code>GET /search/trending</code></li>" +
      "<li>Weighted ecosystem move - calculated from the market caps and 24h changes above; it is SolanaPulse's own arithmetic, not a CoinGecko figure.</li>";
  }

  /* ---- Chart ---- */
  function buildChartSelector(list) {
    var sel = document.getElementById("chart-token");
    var options = list.slice(0, 12);
    if (!options.find(function (c) { return c.id === "solana"; })) {
      options.unshift(state.markets.find(function (c) { return c.id === "solana"; }));
    }
    sel.innerHTML = options.filter(Boolean).map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === state.chartToken ? " selected" : "") + ">" +
        esc(c.name) + " (" + esc(c.symbol.toUpperCase()) + ")</option>";
    }).join("");
  }

  function selectToken(id) {
    state.chartToken = id;
    var sel = document.getElementById("chart-token");
    if (sel.querySelector('option[value="' + id + '"]')) sel.value = id;
    loadChart();
    document.querySelectorAll("#eco-table tr").forEach(function (row) {
      row.classList.toggle("selected", row.getAttribute("data-id") === id);
    });
    var chart = document.getElementById("price-chart");
    if (chart) chart.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function loadChart() {
    var coin = state.markets.find(function (c) { return c.id === state.chartToken; });
    state.chartName = coin ? coin.name + " (" + coin.symbol.toUpperCase() + ")" : state.chartToken;
    return get("/coins/" + state.chartToken + "/market_chart?vs_currency=usd&days=" + state.chartDays)
      .then(function (d) {
        state.chartPoints = d.prices || [];
        drawChart();
      })
      .catch(function (err) {
        console.error(err);
        document.getElementById("chart-stats").innerHTML = '<span class="muted">Chart data unavailable.</span>';
      });
  }

  function drawChart() {
    var canvas = document.getElementById("price-chart");
    var ctx = canvas.getContext("2d");
    var pts = state.chartPoints;
    var wrap = canvas.parentElement;
    var w = wrap.clientWidth;
    var h = 260;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.height = h + "px";
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    if (!pts.length) { ctx.fillStyle = "#9a97c4"; ctx.fillText("No chart data", 10, 20); return; }

    var padL = 8, padR = 70, padT = 14, padB = 24;
    var vals = pts.map(function (p) { return p[1]; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (max === min) { max = min * 1.01; min = min * 0.99; }
    var x = function (i) { return padL + (i / (pts.length - 1)) * (w - padL - padR); };
    var y = function (v) { return padT + (1 - (v - min) / (max - min)) * (h - padT - padB); };

    ctx.strokeStyle = "#2a2960";
    ctx.fillStyle = "#9a97c4";
    ctx.font = "11px system-ui, sans-serif";
    ctx.textAlign = "left";
    [0.25, 0.5, 0.75].forEach(function (f) {
      var gy = padT + f * (h - padT - padB);
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
    });
    ctx.fillText(fmtPrice(max), w - padR + 6, padT + 4);
    ctx.fillText(fmtPrice(min), w - padR + 6, h - padB + 4);
    ctx.fillText(fmtDate(pts[0][0]), padL, h - 6);
    ctx.fillText(fmtDate(pts[pts.length - 1][0]), w - padR - 46, h - 6);

    var grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, "rgba(153, 69, 255, 0.45)");
    grad.addColorStop(1, "rgba(20, 241, 149, 0.05)");
    ctx.beginPath();
    pts.forEach(function (p, i) { i === 0 ? ctx.moveTo(x(i), y(p[1])) : ctx.lineTo(x(i), y(p[1])); });
    ctx.lineTo(x(pts.length - 1), h - padB);
    ctx.lineTo(x(0), h - padB);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    pts.forEach(function (p, i) { i === 0 ? ctx.moveTo(x(i), y(p[1])) : ctx.lineTo(x(i), y(p[1])); });
    ctx.strokeStyle = "#14f195";
    ctx.lineWidth = 2;
    ctx.stroke();

    var first = pts[0][1], last = pts[pts.length - 1][1];
    var chg = ((last - first) / first) * 100;
    var hi = Math.max.apply(null, vals), lo = Math.min.apply(null, vals);
    document.getElementById("chart-stats").innerHTML =
      "<span><strong>" + esc(state.chartName) + "</strong> · " + state.chartDays + " days</span>" +
      "<span>Start <b>" + fmtPrice(first) + "</b></span>" +
      "<span>Now <b>" + fmtPrice(last) + "</b></span>" +
      '<span>Change <b class="' + pctClass(chg) + '">' + fmtPct(chg, true) + "</b></span>" +
      "<span>High <b>" + fmtPrice(hi) + "</b></span>" +
      "<span>Low <b>" + fmtPrice(lo) + "</b></span>" +
      '<span class="muted">Data by CoinGecko</span>';

    canvas.onmousemove = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var mx = ev.clientX - rect.left;
      var idx = Math.round(((mx - padL) / (w - padL - padR)) * (pts.length - 1));
      idx = Math.max(0, Math.min(pts.length - 1, idx));
      var tip = document.getElementById("chart-tip");
      tip.hidden = false;
      tip.textContent = fmtDateTime(pts[idx][0]) + " · " + fmtPrice(pts[idx][1]);
      tip.style.left = x(idx) + "px";
      tip.style.top = y(pts[idx][1]) + "px";
      drawChartHover(idx);
    };
    canvas.onmouseleave = function () {
      document.getElementById("chart-tip").hidden = true;
      drawChart();
    };
    canvas._hoverIdx = null;
  }

  function drawChartHover(idx) {
    var canvas = document.getElementById("price-chart");
    if (canvas._hoverIdx === idx) return;
    canvas._hoverIdx = idx;
    var ctx = canvas.getContext("2d");
    var pts = state.chartPoints;
    var w = canvas.parentElement.clientWidth, h = 260;
    drawChart();
    var padL = 8, padR = 70, padT = 14, padB = 24;
    var vals = pts.map(function (p) { return p[1]; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (max === min) { max = min * 1.01; min = min * 0.99; }
    var x = padL + (idx / (pts.length - 1)) * (w - padL - padR);
    var y = padT + (1 - (pts[idx][1] - min) / (max - min)) * (h - padT - padB);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#14f195";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, h - padB);
    ctx.strokeStyle = "rgba(154, 151, 196, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /* ---- Events ---- */
  document.getElementById("chart-token").addEventListener("change", function (e) {
    state.chartToken = e.target.value;
    loadChart();
    document.querySelectorAll("#eco-table tr").forEach(function (row) {
      row.classList.toggle("selected", row.getAttribute("data-id") === state.chartToken);
    });
  });
  document.querySelectorAll(".range-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".range-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      state.chartDays = parseInt(btn.getAttribute("data-days"), 10);
      loadChart();
    });
  });
  document.getElementById("refresh-now").addEventListener("click", loadAll);
  window.addEventListener("resize", function () { if (state.chartPoints.length) drawChart(); });

  loadAll();
  setInterval(loadAll, 5 * 60 * 1000);
})();
