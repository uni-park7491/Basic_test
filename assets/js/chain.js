/* W SC — Anubis RPC + official API + GeckoTerminal */
(function (global) {
  const OFF = global.WSC_OFFICIAL;
  const ZERO = "0x0000000000000000000000000000000000000000";
  const SEL = {
    name: "0x06fdde03",
    symbol: "0x95d89b41",
    decimals: "0x313ce567",
    totalSupply: "0x18160ddd",
    balanceOf: "0x70a08231",
    feeRatio: "0x41744dd4",
    PRECISION: "0xaaf5eb68",
    buyFeeRatio: "0xbffad1ad",
    epoch: "0x900cf0cf",
    circulatingSupply: "0x9358928b",
    index: "0x2986c0e5",
    getReserves: "0x0902f1ac",
    token0: "0x0dfe1681",
    token1: "0xd21220a7",
    referrerOf: "0xd21cacdf",
    levelOf: "0x5c138c9d",
    referralsLength: "0xa4d86f89",
    getROOT: "0xa3c095d9",
    members: "0x08ae4b0c",
    claimEnabled: "0x2866ed21",
    globalUsdtDeposited: "0x486f4223",
    totalUsdtSubscribed: "0x9e206173",
    nftUnit: "0x56ec7f11",
    nftEntitled: "0x7dfded2e",
    nftClaimable: "0x6230cc16",
    nftClaimedOf: "0xc5d3c012",
    getUserSubscriptions: "0x2e6ca588",
    pendingReleaseTotal: "0x9475d330",
    lastPrice: "0x053f14da",
    participateRound: "0xf7ed5272",
    rounds: "0x8c65c81f",
    minimumParticipate: "0x006ccbb5",
    participatePaused: "0x3b0b86fe",
    turbineBal: "0x780ce197",
    claimInfoLength: "0x5ce6b6f2",
    principalOf: "0x61e20a1c",
    pendingInterest: "0x78a1bd44",
    minimumStake: "0xec5ffac2",
    redeemableNow: "0x66b223fb",
    frozenBalance: "0x266565a9",
    unlockTimeOf: "0x469a6947",
    depositsOpen: "0x549c4627",
    depositTerm: "0x6820b876",
    stakesLength: "0x49fc9df7",
    mountDuration: "0xbeac3d96",
    totalMounted: "0xb64529cc",
    validCountOf: "0xbdd4816d",
    claimable: "0x402914f5",
    requiredNftCount: "0x781c3976",
    dao3Balance: "0xf9c06040",
    dao3BalanceWithYield: "0xa874ee15",
    usdtBalance: "0xaaa36eb4",
    yieldAprBps: "0xd5785401",
    getStakedAmount: "0x4da6a556",
    supplied: "0x6e422831",
    excessReserves: "0x0c3513a8",
  };

  let rpcIndex = 0;
  const rpcList = OFF.meta.rpc.slice();

  function isAddr(s) {
    return /^0x[a-fA-F0-9]{40}$/.test(String(s || "").trim());
  }
  function norm(s) {
    return String(s || "").trim().toLowerCase();
  }
  function padAddr(addr) {
    return addr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  }
  function padUint(n) {
    const hex = (typeof n === "bigint" ? n : BigInt(n)).toString(16);
    return hex.padStart(64, "0");
  }
  function data(sel, ...args) {
    return sel + args.join("");
  }
  function asAddr(hex) {
    if (!hex || hex === "0x") return ZERO;
    return "0x" + hex.slice(-40);
  }
  function asUint(hex) {
    if (!hex || hex === "0x") return 0n;
    return BigInt(hex);
  }
  function decodeString(hex) {
    if (!hex || hex === "0x" || hex.length < 66) return "";
    try {
      const raw = hex.slice(2);
      const off = parseInt(raw.slice(0, 64), 16) * 2;
      const len = parseInt(raw.slice(off, off + 64), 16);
      const body = raw.slice(off + 64, off + 64 + len * 2);
      const bytes = body.match(/.{1,2}/g) || [];
      return decodeURIComponent(
        bytes.map((b) => "%" + b).join("")
      ).replace(/\u0000/g, "");
    } catch {
      return "";
    }
  }

  function fmt(amount, decimals, digits = 4) {
    if (amount == null) return "—";
    const d = BigInt(decimals);
    const v = typeof amount === "bigint" ? amount : BigInt(amount);
    const base = 10n ** d;
    const neg = v < 0n;
    const abs = neg ? -v : v;
    const ip = abs / base;
    const fp = abs % base;
    const frac = fp.toString().padStart(Number(d), "0").slice(0, digits);
    const ipStr = ip.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${neg ? "-" : ""}${ipStr}.${frac}`;
  }

  function fmtPct(n, digits = 2) {
    if (!Number.isFinite(n)) return "—";
    return (n * 100).toFixed(digits) + "%";
  }

  function short(addr) {
    if (!addr) return "—";
    return addr.slice(0, 6) + "…" + addr.slice(-4);
  }

  async function rpc(method, params) {
    let lastErr;
    for (let i = 0; i < rpcList.length; i++) {
      const url = rpcList[(rpcIndex + i) % rpcList.length];
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        });
        const json = await res.json();
        if (json.error) throw new Error(json.error.message || "rpc error");
        rpcIndex = (rpcIndex + i) % rpcList.length;
        return json.result;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("RPC 실패");
  }

  async function ethCall(to, calldata) {
    try {
      return await rpc("eth_call", [{ to, data: calldata }, "latest"]);
    } catch {
      return null;
    }
  }

  async function getCode(addr) {
    return rpc("eth_getCode", [addr, "latest"]);
  }

  async function geckoPool(pool) {
    const url = `https://api.geckoterminal.com/api/v2/networks/anubis/pools/${pool.toLowerCase()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("GeckoTerminal " + res.status);
    return res.json();
  }

  async function officialGet(path) {
    const res = await fetch(OFF.meta.api + path);
    if (!res.ok) throw new Error("official API " + res.status);
    return res.json();
  }

  async function blockscoutAddress(addr) {
    const url = `${OFF.meta.explorer}/api/v2/addresses/${addr}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    return res.json();
  }

  function poolSignal(attrs) {
    const tx = attrs.transactions && attrs.transactions.h24;
    const buys = (tx && tx.buys) || 0;
    const sells = (tx && tx.sells) || 0;
    const chg = Number((attrs.price_change_percentage && attrs.price_change_percentage.h24) || 0);
    const vol = Number((attrs.volume_usd && attrs.volume_usd.h24) || 0);
    const ratio = sells === 0 ? (buys > 0 ? 99 : 1) : buys / sells;
    let side = "중립";
    if (ratio >= 1.15 && chg >= 0) side = "매수";
    else if (ratio <= 0.85 || chg <= -0.4) side = "매도";
    else if (buys > sells) side = "약한 매수";
    else if (sells > buys) side = "약한 매도";
    return { buys, sells, chg, vol, ratio, side };
  }

  function analyzeSentence(adao, gwkey, apyPct, adaoPrice) {
    const a = adao.side;
    const g = gwkey.side;
    const bits = [];
    bits.push(
      `ADAO2는 24h ${adao.buys.toLocaleString()}매수/${adao.sells.toLocaleString()}매도·${adao.chg >= 0 ? "+" : ""}${adao.chg.toFixed(2)}%로 ${a} 우세`
    );
    bits.push(
      `GWKEY는 ${gwkey.buys.toLocaleString()}매수/${gwkey.sells.toLocaleString()}매도·${gwkey.chg >= 0 ? "+" : ""}${gwkey.chg.toFixed(2)}%로 ${g}`
    );
    bits.push(`온체인 리베이스 APY는 약 ${apyPct.toFixed(1)}%`);
    bits.push(`현 시세 $${adaoPrice.toFixed(2)}`);
    return bits.join("이고, ") + "이다.";
  }

  async function loadProtocol() {
    const C = OFF.tokens;
    const ST = OFF.contracts.find((x) => x.key === "STAKING").address;
    const PAIR = OFF.pairs.ADAO2_USDT;
    const TRE = OFF.contracts.find((x) => x.key === "TREASURY").address;

    const [epochRaw, circRaw, indexRaw, reservesRaw, token0Raw, adaoFee, adaoPrec, adaoBuy, gwFee, gwPrec, gwBuy, suppliedRaw] =
      await Promise.all([
        ethCall(ST, SEL.epoch),
        ethCall(C.SADAO2.address, SEL.circulatingSupply),
        ethCall(C.SADAO2.address, SEL.index),
        ethCall(PAIR, SEL.getReserves),
        ethCall(PAIR, SEL.token0),
        ethCall(C.ADAO2.address, SEL.feeRatio),
        ethCall(C.ADAO2.address, SEL.PRECISION),
        ethCall(C.ADAO2.address, SEL.buyFeeRatio),
        ethCall(C.GWKEY.address, SEL.feeRatio),
        ethCall(C.GWKEY.address, SEL.PRECISION),
        ethCall(C.GWKEY.address, SEL.buyFeeRatio),
        ethCall(TRE, SEL.supplied),
      ]);

    let epoch = { length: 43200, number: 0, endTime: 0, distribute: 0n };
    if (epochRaw && epochRaw.length >= 2 + 64 * 4) {
      const h = epochRaw.slice(2);
      epoch = {
        length: Number(asUint("0x" + h.slice(0, 64))),
        number: Number(asUint("0x" + h.slice(64, 128))),
        endTime: Number(asUint("0x" + h.slice(128, 192))),
        distribute: asUint("0x" + h.slice(192, 256)),
      };
    }
    const circ = asUint(circRaw);
    const index = asUint(indexRaw);
    const rebase = circ > 0n ? Number(epoch.distribute) / Number(circ) : 0;
    const apy = rebase > 0 ? Math.pow(1 + rebase, 365 * 2) - 1 : 0;

    let adaoPrice = 0;
    if (reservesRaw && token0Raw) {
      const h = reservesRaw.slice(2);
      const r0 = asUint("0x" + h.slice(0, 64));
      const r1 = asUint("0x" + h.slice(64, 128));
      const t0 = asAddr(token0Raw).toLowerCase();
      const adaoIs0 = t0 === C.ADAO2.address.toLowerCase();
      const adaoRes = Number(adaoIs0 ? r0 : r1) / 1e9;
      const usdtRes = Number(adaoIs0 ? r1 : r0) / 1e6;
      adaoPrice = adaoRes > 0 ? usdtRes / adaoRes : 0;
    }

    const sellA = Number(asUint(adaoFee));
    const precA = Number(asUint(adaoPrec)) || 100000;
    const buyA = Number(asUint(adaoBuy));
    const sellG = Number(asUint(gwFee));
    const precG = Number(asUint(gwPrec)) || 100000;
    const buyG = Number(asUint(gwBuy));

    return {
      epoch,
      circ,
      index,
      rebase,
      apy,
      adaoPrice,
      minStakeAdao: adaoPrice > 0 ? 100 / adaoPrice : 0,
      fees: {
        adaoSell: sellA / precA,
        adaoBuy: buyA / precA,
        gwSell: sellG / precG,
        gwBuy: buyG / precG,
        adaoSellRatio: sellA,
        adaoPrec: precA,
        gwSellRatio: sellG,
        gwPrec: precG,
        amm: 0.003,
      },
      supplied: asUint(suppliedRaw),
    };
  }

  async function loadMarkets() {
    const [adao, gwkey, officialPrice] = await Promise.all([
      geckoPool(OFF.pairs.ADAO2_USDT),
      geckoPool(OFF.pairs.GWKEY_USDT),
      officialGet("/price").catch(() => null),
    ]);
    return {
      adao: adao.data.attributes,
      gwkey: gwkey.data.attributes,
      officialPrice: officialPrice && Number(officialPrice.price),
    };
  }

  async function loadIloGlobal() {
    const ILO = OFF.contracts.find((x) => x.key === "ILO").address;
    const [enabled, globalDep, nftUnit, round, lastPrice, paused, minP, r1] = await Promise.all([
      ethCall(ILO, SEL.claimEnabled),
      ethCall(ILO, SEL.globalUsdtDeposited),
      ethCall(ILO, SEL.nftUnit),
      ethCall(ILO, SEL.participateRound),
      ethCall(ILO, SEL.lastPrice),
      ethCall(ILO, SEL.participatePaused),
      ethCall(ILO, SEL.minimumParticipate),
      ethCall(ILO, data(SEL.rounds, padUint(1n))),
    ]);
    let roundInfo = { multBps: 25000, onchain: true, usdtRaised: 0n };
    if (r1 && r1.length >= 2 + 64 * 3) {
      const h = r1.slice(2);
      roundInfo = {
        multBps: Number(asUint("0x" + h.slice(0, 64))),
        onchain: asUint("0x" + h.slice(64, 128)) !== 0n,
        usdtRaised: asUint("0x" + h.slice(128, 192)),
      };
    }
    return {
      claimEnabled: asUint(enabled) === 1n,
      globalUsdt: asUint(globalDep),
      nftUnit: asUint(nftUnit),
      participateRound: Number(asUint(round)),
      lastPrice: asUint(lastPrice),
      paused: asUint(paused) === 1n,
      minimum: asUint(minP),
      round: roundInfo,
    };
  }

  function decodeSubscriptions(hex) {
    const out = [];
    if (!hex || hex.length < 130) return out;
    try {
      const raw = hex.slice(2);
      const off = Number(asUint("0x" + raw.slice(0, 64))) * 2;
      const len = Number(asUint("0x" + raw.slice(off, off + 64)));
      let p = off + 64;
      for (let i = 0; i < len && i < 50; i++) {
        out.push({
          usdtAmount: asUint("0x" + raw.slice(p, p + 64)),
          timestamp: Number(asUint("0x" + raw.slice(p + 64, p + 128))),
          round: Number(asUint("0x" + raw.slice(p + 128, p + 192))),
        });
        p += 192;
      }
    } catch {
      /* ignore */
    }
    return out;
  }

  async function loadAccount(addr) {
    const A = addr;
    const arg = padAddr(A);
    const C = OFF.tokens;
    const find = (k) => OFF.contracts.find((x) => x.key === k).address;
    const DEMAND = find("DEMAND");
    const ILO = find("ILO");
    const TUR = find("TURBINE");
    const COMM = find("COMMUNITY");
    const FACADE = find("STAKED_FACADE");
    const MOUNT = find("NFT_MOUNT");
    const DAO_R = find("DAO_REWARD");
    const MINT = find("MINT_REWARD");
    const ACC = find("ACCOUNTING");
    const LONGS = [
      { days: 180, address: find("LONG_180") },
      { days: 360, address: find("LONG_360") },
      { days: 540, address: find("LONG_540") },
    ];

    const calls = {
      adaoBal: [C.ADAO2.address, data(SEL.balanceOf, arg)],
      usdtBal: [C.USDT.address, data(SEL.balanceOf, arg)],
      gwkeyBal: [C.GWKEY.address, data(SEL.balanceOf, arg)],
      nftBal: [C.KEYNFT.address, data(SEL.balanceOf, arg)],
      principal: [DEMAND, data(SEL.principalOf, arg)],
      interest: [DEMAND, data(SEL.pendingInterest, arg)],
      redeemable: [DEMAND, data(SEL.redeemableNow, arg)],
      frozen: [DEMAND, data(SEL.frozenBalance, arg)],
      unlock: [DEMAND, data(SEL.unlockTimeOf, arg)],
      minStake: [DEMAND, SEL.minimumStake],
      depositsOpen: [DEMAND, SEL.depositsOpen],
      stakedAmount: [FACADE, data(SEL.getStakedAmount, arg)],
      turbineBal: [TUR, data(SEL.turbineBal, arg)],
      turbineClaims: [TUR, data(SEL.claimInfoLength, arg)],
      iloUsdt: [ILO, data(SEL.totalUsdtSubscribed, arg)],
      nftEntitled: [ILO, data(SEL.nftEntitled, arg)],
      nftClaimable: [ILO, data(SEL.nftClaimable, arg)],
      nftClaimed: [ILO, data(SEL.nftClaimedOf, arg)],
      pendingRelease: [ILO, data(SEL.pendingReleaseTotal, arg)],
      subs: [ILO, data(SEL.getUserSubscriptions, arg)],
      referrer: [COMM, data(SEL.referrerOf, arg)],
      level: [COMM, data(SEL.levelOf, arg)],
      refsLen: [COMM, data(SEL.referralsLength, arg)],
      root: [COMM, SEL.getROOT],
      mounted: [MOUNT, data(SEL.validCountOf, arg)],
      mountTotal: [MOUNT, SEL.totalMounted],
      mountDur: [MOUNT, SEL.mountDuration],
      daoClaim: [DAO_R, data(SEL.claimable, arg)],
      mintClaim: [MINT, data(SEL.claimable, arg)],
      accDao3: [ACC, data(SEL.dao3Balance, arg)],
      accYield: [ACC, data(SEL.dao3BalanceWithYield, arg)],
      accUsdt: [ACC, data(SEL.usdtBalance, arg)],
      yieldApr: [ACC, SEL.yieldAprBps],
    };
    LONGS.forEach((L) => {
      calls["longLen" + L.days] = [L.address, data(SEL.stakesLength, arg)];
      calls["longTerm" + L.days] = [L.address, SEL.depositTerm];
    });

    const keys = Object.keys(calls);
    const results = await Promise.all(keys.map((k) => ethCall(calls[k][0], calls[k][1])));
    const R = {};
    keys.forEach((k, i) => {
      R[k] = results[i];
    });

    const referrer = asAddr(R.referrer);
    const joined = referrer.toLowerCase() !== ZERO;
    const level = Number(asUint(R.level));

    const uplines = [];
    let cursor = referrer;
    for (let i = 0; i < 10; i++) {
      if (!cursor || cursor.toLowerCase() === ZERO) break;
      uplines.push(cursor);
      const next = asAddr(await ethCall(COMM, data(SEL.referrerOf, padAddr(cursor))));
      if (!next || next.toLowerCase() === ZERO || next.toLowerCase() === cursor.toLowerCase()) break;
      if (uplines.some((u) => u.toLowerCase() === next.toLowerCase())) break;
      cursor = next;
    }

    const [cobweb, dao, mynodes, nodes] = await Promise.all([
      officialGet("/cobweb?address=" + A).catch(() => ({ records: [] })),
      officialGet("/dao?address=" + A).catch(() => null),
      officialGet("/dao/mynodes?address=" + A).catch(() => ({ nodes: [] })),
      officialGet("/dao/nodes?address=" + A).catch(() => ({ nodes: [] })),
    ]);

    const downFromMine = (mynodes.nodes || []).map((n) => n.address).filter(Boolean);
    const downFromNodes = (nodes.nodes || []).map((n) => n.address).filter(Boolean);
    const downSet = [];
    const seen = new Set();
    downFromMine.concat(downFromNodes).forEach((d) => {
      const k = d.toLowerCase();
      if (!seen.has(k) && isAddr(d)) {
        seen.add(k);
        downSet.push(d);
      }
    });

    return {
      balances: {
        adao2: asUint(R.adaoBal),
        usdt: asUint(R.usdtBal),
        gwkey: asUint(R.gwkeyBal),
        nft: Number(asUint(R.nftBal)),
      },
      staking: {
        principal: asUint(R.principal),
        interest: asUint(R.interest),
        redeemable: asUint(R.redeemable),
        frozen: asUint(R.frozen),
        unlock: Number(asUint(R.unlock)),
        minStake: asUint(R.minStake),
        depositsOpen: asUint(R.depositsOpen) === 1n,
        facadeStaked: asUint(R.stakedAmount),
        long: LONGS.map((L) => ({
          days: L.days,
          address: L.address,
          count: Number(asUint(R["longLen" + L.days])),
          term: Number(asUint(R["longTerm" + L.days])),
        })),
      },
      turbine: {
        bal: asUint(R.turbineBal),
        claims: Number(asUint(R.turbineClaims)),
        address: TUR,
      },
      ilo: {
        subscribed: asUint(R.iloUsdt),
        nftEntitled: Number(asUint(R.nftEntitled)),
        nftClaimable: Number(asUint(R.nftClaimable)),
        nftClaimed: Number(asUint(R.nftClaimed)),
        pendingRelease: asUint(R.pendingRelease),
        subscriptions: decodeSubscriptions(R.subs),
        address: ILO,
      },
      invite: {
        referrer,
        joined,
        level,
        referralsLength: Number(asUint(R.refsLen)),
        root: asAddr(R.root),
        inviteUrl: OFF.meta.dapp + OFF.meta.invitePath + A,
        uplines,
        downlines: downSet.slice(0, 10),
      },
      contribution: {
        staked: asUint(R.stakedAmount),
        rewards: cobweb.records || [],
        mintClaimable: asUint(R.mintClaim),
      },
      nftMount: {
        valid: Number(asUint(R.mounted)),
        total: Number(asUint(R.mountTotal)),
        duration: Number(asUint(R.mountDur)),
        address: MOUNT,
      },
      dao: {
        cid: dao && dao.level != null ? dao.level : level,
        epoch: dao && dao.epoch,
        claimable: asUint(R.daoClaim),
        records: (dao && dao.records) || [],
        nodes: (mynodes.nodes || []).slice(0, 8),
      },
      accounting: {
        dao3: asUint(R.accDao3),
        dao3Yield: asUint(R.accYield),
        usdt: asUint(R.accUsdt),
        yieldAprBps: Number(asUint(R.yieldApr)),
      },
    };
  }

  async function inspectAddress(addr) {
    const official = OFF.byAddress[norm(addr)];
    let code = "0x";
    let explorer = null;
    try {
      code = await getCode(addr);
    } catch {
      code = "0x";
    }
    try {
      explorer = await blockscoutAddress(addr);
    } catch {
      explorer = null;
    }
    const isContract = !!(code && code !== "0x" && code !== "0x0");
    let token = null;
    if (isContract) {
      const [name, symbol, decimals, supply] = await Promise.all([
        ethCall(addr, SEL.name),
        ethCall(addr, SEL.symbol),
        ethCall(addr, SEL.decimals),
        ethCall(addr, SEL.totalSupply),
      ]);
      token = {
        name: decodeString(name),
        symbol: decodeString(symbol),
        decimals: decimals ? Number(asUint(decimals)) : null,
        totalSupply: supply ? asUint(supply) : null,
      };
    }
    return {
      address: addr,
      isContract,
      official,
      explorer,
      token,
      codeBytes: isContract ? Math.max(0, (code.length - 2) / 2) : 0,
    };
  }

  global.WSC_CHAIN = {
    ZERO,
    isAddr,
    norm,
    fmt,
    fmtPct,
    short,
    asUint,
    poolSignal,
    analyzeSentence,
    loadProtocol,
    loadMarkets,
    loadIloGlobal,
    loadAccount,
    inspectAddress,
    officialGet,
  };
})(window);
