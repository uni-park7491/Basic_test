(function () {
  const OFF = window.WSC_OFFICIAL;
  const C = window.WSC_CHAIN;
  const $ = (id) => document.getElementById(id);

  const state = {
    tab: "scan",
    address: "",
    protocol: null,
    markets: null,
    ilo: null,
    account: null,
    inspect: null,
    lastAt: 0,
    timer: null,
    loading: false,
    offCat: "전체",
  };

  function explorer(addr) {
    return `${OFF.meta.explorer}/address/${addr}`;
  }
  function aLink(addr) {
    return `<a class="addr" href="${explorer(addr)}" target="_blank" rel="noopener">${addr}</a>`;
  }
  function kv(k, v) {
    return `<div class="kv__row"><div class="kv__k">${k}</div><div class="kv__v">${v}</div></div>`;
  }
  function card(title, sub, body) {
    return `<article class="card"><h2>${title}${sub ? `<span>${sub}</span>` : ""}</h2>${body}</article>`;
  }
  function when(ts) {
    if (!ts) return "—";
    try {
      return new Date(ts * 1000).toLocaleString("ko-KR", { hour12: false });
    } catch {
      return String(ts);
    }
  }
  function setErr(msg) {
    const el = $("scanErr");
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  }

  function renderOverview() {
    const el = $("overview");
    const p = state.protocol;
    const m = state.markets;
    const insp = state.inspect;
    if (!p || !m) {
      el.innerHTML = "";
      return;
    }
    const adaoSig = C.poolSignal(m.adao);
    const gwSig = C.poolSignal(m.gwkey);
    const gwPrice = Number(m.gwkey.base_token_price_usd || 0);
    const adaoPrice = m.officialPrice || Number(m.adao.base_token_price_usd || p.adaoPrice || 0);
    const sentence = C.analyzeSentence(adaoSig, gwSig, p.apy * 100, adaoPrice);
    const feeA = p.fees;
    const sellA = (feeA.adaoSell * 100).toFixed(2);
    const buyA = (feeA.adaoBuy * 100).toFixed(2);
    const sellG = (feeA.gwSell * 100).toFixed(2);
    const buyG = (feeA.gwBuy * 100).toFixed(2);

    let inspectHtml = "";
    if (insp) {
      const off = insp.official;
      inspectHtml = card(
        "주소 식별",
        insp.isContract ? "컨트랙트" : "계정(EOA)",
        `<div class="kv">
          ${kv("입력 주소", aLink(insp.address))}
          ${kv("유형", insp.isContract ? `컨트랙트 · ${insp.codeBytes.toLocaleString()} bytes` : "지갑/EOA")}
          ${kv("공식 여부", off ? `<span class="badge badge--off">${off.cat} · ${off.ko}</span>` : "공식 레지스트리 밖")}
          ${off ? kv("메모", off.note || "—") : ""}
          ${insp.token && insp.token.symbol ? kv("토큰", `${insp.token.name || ""} (${insp.token.symbol})`) : ""}
          ${insp.explorer ? kv("탐색기 잔액", insp.explorer.coin_balance ? C.fmt(insp.explorer.coin_balance, 18, 6) + " DAI" : "—") : ""}
        </div>`
      );
    }

    el.innerHTML = `
      ${inspectHtml}
      <div class="grid grid-2">
        ${card(
          "실시간 APY",
          "에포크 " + p.epoch.number,
          `<div class="kv">
            ${kv("스테이킹 APY", `<strong>${(p.apy * 100).toFixed(2)}%</strong>`)}
            ${kv("다음 리베이스", (p.rebase * 100).toFixed(4) + "%")}
            ${kv("에포크 길이", p.epoch.length + "초 (12시간)")}
            ${kv("분배량", C.fmt(p.epoch.distribute, 9, 4) + " ADAO2")}
            ${kv("sADAO2 유통", C.fmt(p.circ, 9, 2))}
            ${kv("인덱스", C.fmt(p.index, 9, 6))}
            ${kv("다음 에포크", when(p.epoch.endTime))}
          </div>
          <p class="note">${OFF.staking.apyWhy}</p>`
        )}
        ${card(
          "스왑 · 시그널",
          "수수료 온체인 반영",
          `<div class="kv">
            ${kv("ADAO2 시세", "$" + adaoPrice.toFixed(4))}
            ${kv("ADAO2 시그널", `<span class="badge badge--${adaoSig.side.includes("매수") ? "buy" : "sell"}">${adaoSig.side}</span> · 24h ${adaoSig.chg.toFixed(2)}%`)}
            ${kv("ADAO2 매수 수수료", buyA + "% 토큰세 + 0.30% AMM = " + (Number(buyA) + 0.3).toFixed(2) + "%")}
            ${kv("ADAO2 매도 수수료", sellA + "% 토큰세 + 0.30% AMM = " + (Number(sellA) + 0.3).toFixed(2) + "%")}
            ${kv("GWKEY 시세", "$" + gwPrice.toLocaleString(undefined, { maximumFractionDigits: 2 }))}
            ${kv("GWKEY 시그널", `<span class="badge badge--${gwSig.side.includes("매수") ? "buy" : "sell"}">${gwSig.side}</span> · 24h ${gwSig.chg.toFixed(2)}%`)}
            ${kv("GWKEY 매수 수수료", buyG + "% 토큰세 + 0.30% AMM = " + (Number(buyG) + 0.3).toFixed(2) + "%")}
            ${kv("GWKEY 매도 수수료", sellG + "% 토큰세 + 0.30% AMM = " + (Number(sellG) + 0.3).toFixed(2) + "%")}
            ${kv("ADAO2 24h", adaoSig.buys + "매수 / " + adaoSig.sells + "매도")}
            ${kv("GWKEY 24h", gwSig.buys + "매수 / " + gwSig.sells + "매도")}
          </div>
          <p class="note"><strong>동태:</strong> ${sentence} 토큰세는 feeRatio÷PRECISION(ADAO2 ${feeA.adaoSellRatio}/${feeA.adaoPrec}, GWKEY ${feeA.gwSellRatio}/${feeA.gwPrec})이고 buyFeeRatio는 둘 다 0입니다.</p>`
        )}
      </div>
      ${card(
        "GWKEY 거버넌스",
        "21만 개 캡",
        `<div class="kv">
          ${kv("GWKEY 현재 가격", "$" + gwPrice.toLocaleString(undefined, { maximumFractionDigits: 2 }))}
          ${kv("공식 토큰", aLink(OFF.tokens.GWKEY.address))}
          ${kv("공식 페어", aLink(OFF.pairs.GWKEY_USDT))}
          ${kv("매수 / 거래", `<a href="${OFF.meta.aveGwkey}" target="_blank" rel="noopener">Ave.ai</a> · <a href="${OFF.meta.geckoGwkey}" target="_blank" rel="noopener">GeckoTerminal</a> · <a href="${OFF.meta.rocketswap}" target="_blank" rel="noopener">RocketSwap</a>`)}
          ${kv("역할", "DAO 의결·거버넌스. ADAO2와 이중 토큰. 총발행 210,000.")}
        </div>`
      )}
    `;
  }

  function renderModules() {
    const el = $("modules");
    const acc = state.account;
    const p = state.protocol;
    const iloG = state.ilo;
    if (!acc || !p || !iloG) {
      if (!state.address) {
        el.innerHTML = `<p class="empty">주소를 스캔하면 스테이킹 · ILO · 터빈 · 레퍼럴이 채워집니다.</p>`;
      } else {
        el.innerHTML = "";
      }
      return;
    }
    const A = acc;
    const minStake = p.minStakeAdao;
    const raised = Number(iloG.round.usdtRaised) / 1e6;
    const global = Number(iloG.globalUsdt) / 1e6;
    const roundPct = raised > 0 ? Math.min(100, (raised / 500000) * 100) : 0;

    const subs = A.ilo.subscriptions
      .map(
        (s, i) =>
          `<div class="tree__item"><span>#${i} · R${s.round} · ${when(s.timestamp)}</span><span>${C.fmt(s.usdtAmount, 6, 2)} USDT</span></div>`
      )
      .join("") || `<p class="empty">청약 내역이 없습니다.</p>`;

    const ups = A.invite.uplines
      .map((u, i) => `<div class="tree__item"><span>상위 ${i + 1}</span>${aLink(u)}</div>`)
      .join("") || `<p class="empty">상위 레퍼럴 없음 (루트이거나 미가입)</p>`;
    const downs = A.invite.downlines
      .map((u, i) => `<div class="tree__item"><span>하위 ${i + 1}</span>${aLink(u)}</div>`)
      .join("") || `<p class="empty">하위 노드를 API에서 찾지 못했습니다.</p>`;

    const longRows = A.staking.long
      .map((L) => kv(`${L.days}일`, `${L.count}건 · ${aLink(L.address)}`))
      .join("");

    const cobweb = (A.contribution.rewards || [])
      .slice(0, 8)
      .map((r) => `<div class="tree__item"><span>${r.block || r.epoch || "—"}</span><span>${r.reward || r.amount || JSON.stringify(r).slice(0, 80)}</span></div>`)
      .join("") || `<p class="empty">기여 보상 기록 없음 (cobweb API)</p>`;

    el.innerHTML = `
      <div class="grid grid-2">
        ${card(
          "보유량",
          "지갑",
          `<div class="kv">
            ${kv("ADAO2", C.fmt(A.balances.adao2, 9, 4))}
            ${kv("USDT", C.fmt(A.balances.usdt, 6, 2))}
            ${kv("GWKEY", C.fmt(A.balances.gwkey, 18, 6))}
            ${kv("KEY NFT", String(A.balances.nft))}
          </div>`
        )}
        ${card(
          "스테이킹",
          "DEMAND",
          `<div class="kv">
            ${kv("현재 원금", C.fmt(A.staking.principal, 9, 4) + " ADAO2")}
            ${kv("파사드 합계", C.fmt(A.staking.facadeStaked, 9, 4))}
            ${kv("대기 이자", C.fmt(A.staking.interest, 9, 4))}
            ${kv("즉시 상환", C.fmt(A.staking.redeemable, 9, 4))}
            ${kv("동결", C.fmt(A.staking.frozen, 9, 4))}
            ${kv("잠금 해제", A.staking.unlock ? when(A.staking.unlock) : "—")}
            ${kv("온체인 최소", C.fmt(A.staking.minStake, 9, 4))}
            ${kv("입금 오픈", A.staking.depositsOpen ? "예" : "아니오")}
            ${kv("컨트랙트", aLink(OFF.contracts.find((x) => x.key === "DEMAND").address))}
          </div>`
        )}
      </div>
      ${card(
        "장기 스테이킹",
        "180 / 360 / 540",
        `<div class="kv">${longRows}</div>
        <p class="note">기간은 초 단위 15,552,000 · 31,104,000 · 46,656,000. DAO 기여 산정은 장기 스테이킹과 연동됩니다.</p>`
      )}
      ${card(
        "터빈",
        "ILO 청구 도착지",
        `<div class="kv">
          ${kv("터빈 잔액", C.fmt(A.turbine.bal, 9, 4))}
          ${kv("청구 건수", String(A.turbine.claims))}
          ${kv("스마트 컨트랙트", aLink(A.turbine.address))}
        </div>
        <p class="note">ILO 「내 청약 내역」의 청구(claimRelease)와 스테이킹 이자 청구가 이 주소 <strong>TURBINE</strong>으로 들어옵니다. 이후 silence / redeemSilence.</p>`
      )}
      ${card(
        "ILO",
        "Gold Age · Round #" + iloG.participateRound,
        `<div class="kv">
          ${kv("1. 청약", (iloG.paused ? "일시정지" : "진행 가능") + " · 최소 " + C.fmt(iloG.minimum, 6, 2) + " USDT")}
          ${kv("2. 현재 라운드 진행률", `R${iloG.participateRound} · ${iloG.round.multBps / 10000}x · 라운드 ${(raised).toLocaleString()} USDT`)}
          ${kv("3. ILO 릴리스", C.fmt(A.ilo.pendingRelease, 9, 4) + " ADAO2 대기")}
          ${kv("4. 내 보유량", C.fmt(A.balances.adao2, 9, 4) + " ADAO2")}
          ${kv("5. 내 청약 내역", C.fmt(A.ilo.subscribed, 6, 2) + " USDT 누적")}
          ${kv("6. KEY NFT 권리", `부여 ${A.ilo.nftEntitled} · 청구가능 ${A.ilo.nftClaimable} · 완료 ${A.ilo.nftClaimed} · 단위 ${C.fmt(iloG.nftUnit, 6, 0)} USDT`)}
          ${kv("청구 활성", iloG.claimEnabled ? "claimEnabled = true" : "비활성")}
          ${kv("글로벌 청약", global.toLocaleString() + " USDT")}
          ${kv("ILO 컨트랙트", aLink(A.ilo.address))}
          ${kv("릴리스 컨트랙트", aLink(OFF.contracts.find((x) => x.key === "LINEAR").address))}
        </div>
        <div class="progress" aria-hidden="true"><i style="width:${roundPct.toFixed(1)}%"></i></div>
        <p class="note">진행률 바는 현재 라운드 모집액 기준 상대 표시입니다. 배수 ${iloG.round.multBps} bps = ${iloG.round.multBps / 10000}x.</p>
        <h2 style="margin-top:16px">내 청약 내역 <span>청구 → 터빈</span></h2>
        <div class="tree">${subs}</div>
        <div class="scan__row" style="margin-top:10px">
          <button class="btn btn--sm" type="button" id="goTurbine">청구 후 터빈으로</button>
          <a class="btn btn--ghost btn--sm" href="${OFF.meta.dapp}/#/ilo" target="_blank" rel="noopener">공식 ILO</a>
        </div>
        <p class="note">${OFF.ilo.claimNote}<br />도착 컨트랙트: ${aLink(A.turbine.address)}</p>`
      )}
      ${card(
        "기여가치",
        "현재 / 최소 / 보상",
        `<div class="kv">
          ${kv("1. 현재 스테이킹 수량", C.fmt(A.contribution.staked, 9, 4) + " ADAO2")}
          ${kv("2. 최소 스테이킹 수량", minStake.toFixed(4) + ` ADAO2 (시가 $100 / $${p.adaoPrice.toFixed(4)})`)}
          ${kv("3. 기여 보상", C.fmt(A.contribution.mintClaimable, 9, 4) + " 청구가능")}
          ${kv("파사드", aLink(OFF.contracts.find((x) => x.key === "STAKED_FACADE").address))}
          ${kv("민트 리워드", aLink(OFF.contracts.find((x) => x.key === "MINT_REWARD").address))}
        </div>
        <p class="note">${OFF.staking.minStakeNote}</p>
        <div class="tree">${cobweb}</div>`
      )}
      ${card(
        "친구초대",
        "Community",
        `<div class="kv">
          ${kv("1. 나의 추천인", A.invite.referrer === C.ZERO ? "없음" : aLink(A.invite.referrer))}
          ${kv("2. 내 초대 링크", `<a href="${A.invite.inviteUrl}" target="_blank" rel="noopener">${A.invite.inviteUrl}</a>`)}
          ${kv("3. 직접 추천", String(A.invite.referralsLength) + "명")}
          ${kv("4. 가입상태", A.invite.joined ? `<span class="badge badge--ok">가입됨</span>` : `<span class="badge badge--sell">미가입</span>`)}
          ${kv("5. levelOf 원시값", `<strong>${A.invite.level}</strong>`)}
          ${kv("커뮤니티 루트", aLink(A.invite.root))}
          ${kv("커뮤니티 컨트랙트", aLink(OFF.contracts.find((x) => x.key === "COMMUNITY").address))}
        </div>
        <p class="note"><strong>evelOf / levelOf:</strong> ${OFF.levelOf.explain}</p>
        <h2 style="margin-top:14px">6. 나와 연결된 레퍼럴 <span>상위·하위 각 10</span></h2>
        <p class="note">상위는 referrerOf를 최대 10홉 추적. 하위는 공식 API <code>/dao/mynodes</code> · <code>/dao/nodes</code>.</p>
        <div class="tree">${ups}</div>
        <div class="tree" style="margin-top:8px">${downs}</div>`
      )}
      ${card(
        "NFT 마운트",
        "60일 단방향",
        `<div class="kv">
          ${kv("유효 마운트", String(A.nftMount.valid))}
          ${kv("전체 마운트", String(A.nftMount.total))}
          ${kv("기간", A.nftMount.duration ? (A.nftMount.duration / 86400).toFixed(0) + "일" : "—")}
          ${kv("컨트랙트", aLink(A.nftMount.address))}
          ${kv("KEY NFT", aLink(OFF.tokens.KEYNFT.address))}
        </div>
        <p class="note">누적 1,000 USDT ILO당 KEY NFT 1개. 마운트는 회수 불가·기간 후 소멸로 안내됩니다.</p>`
      )}
      ${card(
        "DAO",
        "CID · Rewards",
        `<div class="kv">
          ${kv("CID (Community ID)", `<strong>V${A.dao.cid}</strong> · 직급/레벨 표기`)}
          ${kv("Rewards", C.fmt(A.dao.claimable, 9, 4))}
          ${kv("DAO 에포크", A.dao.epoch == null ? "—" : String(A.dao.epoch))}
          ${kv("리워드 컨트랙트", aLink(OFF.contracts.find((x) => x.key === "DAO_REWARD").address))}
        </div>
        <p class="note">화면의 CID는 커뮤니티 level을 V접두로 붙인 직급 표기입니다. 보상은 DAO_REWARD.claimable.</p>`
      )}
    `;

    const go = $("goTurbine");
    if (go) {
      go.addEventListener("click", () => {
        document.querySelectorAll(".card").forEach((n) => {
          if (n.querySelector("h2") && n.querySelector("h2").textContent.includes("터빈")) {
            n.scrollIntoView({ behavior: "smooth", block: "start" });
            n.style.outline = "2px solid var(--gold)";
            setTimeout(() => {
              n.style.outline = "";
            }, 1600);
          }
        });
      });
    }
  }

  function renderOfficial() {
    const cats = ["전체", ...Array.from(new Set(OFF.contracts.map((c) => c.cat)))];
    $("offFilter").innerHTML = cats
      .map((c) => `<button type="button" data-cat="${c}" class="${state.offCat === c ? "is-on" : ""}">${c}</button>`)
      .join("");
    const q = ($("offSearch").value || "").trim().toLowerCase();
    const rows = OFF.contracts.filter((c) => {
      if (state.offCat !== "전체" && c.cat !== state.offCat) return false;
      if (!q) return true;
      return (c.ko + c.key + c.address + c.cat + (c.note || "")).toLowerCase().includes(q);
    });
    $("offList").innerHTML = rows
      .map(
        (c) => `<button type="button" class="row" data-addr="${c.address}">
          <div><div class="cat">${c.cat} · ${c.key}</div><div class="ko">${c.ko}</div><div class="ad">${c.address}</div></div>
          <div class="addr">스캔</div>
        </button>`
      )
      .join("");
    $("legacyList").innerHTML = OFF.legacyBsc
      .map(
        (c) => `<a href="${c.explorer}" target="_blank" rel="noopener">
          <div><div class="cat">${c.cat}</div><div class="ko">${c.ko}</div><div class="ad">${c.address}</div></div>
          <div>BscScan</div>
        </a>`
      )
      .join("");
  }

  function renderBrief() {
    $("briefCard").innerHTML = `
      <h2>WebKey Plus 재조사 <span>${OFF.meta.syncedAt}</span></h2>
      <div class="kv">
        ${kv("공식 DApp", `<a href="${OFF.meta.dapp}" target="_blank" rel="noopener">${OFF.meta.dapp}</a>`)}
        ${kv("공식 API", OFF.meta.api)}
        ${kv("체인", `${OFF.meta.chainName} · chainId ${OFF.meta.chainId}`)}
        ${kv("RPC", OFF.meta.rpc.join(" · "))}
        ${kv("탐색기", `<a href="${OFF.meta.explorer}" target="_blank" rel="noopener">browser.anubispace.org</a>`)}
        ${kv("브릿지", `<a href="${OFF.meta.bridge}" target="_blank" rel="noopener">Anubis Bridge</a>`)}
        ${kv("이중 토큰", "A-DAO2(가치) + GWKEY(거버넌스, 21만 개)")}
        ${kv("ADAO2 매도세", "6.00% = 6000/100000")}
        ${kv("GWKEY 매도세", "4.00% = 4000/100000")}
        ${kv("매수 토큰세", "buyFeeRatio = 0")}
        ${kv("AMM", "RocketSwap 0.30%")}
        ${kv("APY", OFF.staking.apyFormula)}
        ${kv("ILO 청구", "ILO.claimRelease → TURBINE " + OFF.contracts.find((x) => x.key === "TURBINE").address)}
        ${kv("초대 링크", "https://adao2.io/#/invite-friends?referrer={주소}")}
        ${kv("levelOf", "Community.levelOf(address) · DAO CID = V{level}")}
      </div>
      <p class="note">
        기존 BNB Chain WKEY/B-DAO2에서 Anubis Chain A-DAO2/GWKEY로 이중 체인 전환이 제시됐습니다.
        DApp 메뉴는 대시보드, Swap, 스테이킹, 장기 스테이킹, Turbine, Bond, ILO, 커뮤니티, DAO, GWKEY, 수익지갑, NFT 마운트입니다.
        본 스캐너는 그 메뉴의 읽기 함수와 공식 주소를 그대로 매핑합니다.
        소스 키: adao2.io 번들의 <code>kge[6714]</code>.
      </p>
    `;
  }

  function bindOfficial() {
    $("offFilter").onclick = (e) => {
      const b = e.target.closest("button[data-cat]");
      if (!b) return;
      state.offCat = b.dataset.cat;
      renderOfficial();
    };
    $("offList").onclick = (e) => {
      const b = e.target.closest("[data-addr]");
      if (!b) return;
      $("addrInput").value = b.dataset.addr;
      document.querySelector('[data-tab="scan"]').click();
      runScan(b.dataset.addr);
    };
    $("offSearch").oninput = () => renderOfficial();
  }

  async function refreshLive(fullAccount) {
    if (state.loading) return;
    state.loading = true;
    $("liveLabel").textContent = "갱신 중";
    $("scanBtn").disabled = true;
    $("refreshBtn").disabled = true;
    try {
      const jobs = [C.loadProtocol(), C.loadMarkets(), C.loadIloGlobal()];
      if (fullAccount && state.address) jobs.push(C.loadAccount(state.address), C.inspectAddress(state.address));
      const out = await Promise.all(jobs);
      state.protocol = out[0];
      state.markets = out[1];
      state.ilo = out[2];
      if (fullAccount && state.address) {
        state.account = out[3];
        state.inspect = out[4];
      }
      state.lastAt = Date.now();
      $("updatedAt").textContent = "갱신 " + new Date(state.lastAt).toLocaleTimeString("ko-KR", { hour12: false }) + " · 오차 1~3분";
      $("liveLabel").textContent = "LIVE";
      setErr("");
      renderOverview();
      renderModules();
    } catch (e) {
      console.error(e);
      setErr("온체인/시세 조회 실패: " + (e.message || e));
      $("liveLabel").textContent = "오류";
    } finally {
      state.loading = false;
      $("scanBtn").disabled = false;
      $("refreshBtn").disabled = false;
    }
  }

  async function runScan(raw) {
    const addr = String(raw || "").trim();
    if (!C.isAddr(addr)) {
      setErr("올바른 0x 주소(40 hex)를 입력하세요.");
      return;
    }
    state.address = addr;
    history.replaceState(null, "", "#/scan/" + addr);
    await refreshLive(true);
  }

  function startTimer() {
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(() => {
      refreshLive(!!state.address);
    }, 90 * 1000);
  }

  function initTabs() {
    document.querySelector(".tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (!b) return;
      state.tab = b.dataset.tab;
      document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("is-on", x === b));
      document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("is-on", p.id === "panel-" + state.tab));
    });
  }

  function init() {
    $("quickChips").innerHTML = [
      ["ADAO2", OFF.tokens.ADAO2.address],
      ["GWKEY", OFF.tokens.GWKEY.address],
      ["ILO", OFF.contracts.find((x) => x.key === "ILO").address],
      ["터빈", OFF.contracts.find((x) => x.key === "TURBINE").address],
      ["커뮤니티", OFF.contracts.find((x) => x.key === "COMMUNITY").address],
    ]
      .map(([n, a]) => `<button type="button" class="chip" data-addr="${a}">${n}</button>`)
      .join("");
    $("quickChips").onclick = (e) => {
      const b = e.target.closest("[data-addr]");
      if (!b) return;
      $("addrInput").value = b.dataset.addr;
      runScan(b.dataset.addr);
    };
    $("scanBtn").onclick = () => runScan($("addrInput").value);
    $("refreshBtn").onclick = () => refreshLive(!!state.address);
    $("officialScanBtn").onclick = () => {
      $("addrInput").value = OFF.tokens.ADAO2.address;
      runScan(OFF.tokens.ADAO2.address);
    };
    $("addrInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") runScan($("addrInput").value);
    });

    const hash = location.hash || "";
    const found = hash.match(/0x[a-fA-F0-9]{40}/);
    if (found) $("addrInput").value = found[0];
    const q = new URLSearchParams(location.search);
    if (q.get("referrer") && C.isAddr(q.get("referrer"))) $("addrInput").value = q.get("referrer");

    initTabs();
    renderOfficial();
    renderBrief();
    bindOfficial();
    refreshLive(!!($("addrInput").value && C.isAddr($("addrInput").value))).then(() => {
      if ($("addrInput").value && C.isAddr($("addrInput").value)) runScan($("addrInput").value);
    });
    startTimer();
  }

  init();
})();
