/**
 * WebKey Plus 공식 컨트랙트 레지스트리
 * 출처: 공식 DApp adao2.io 번들(2026-08 동기화), Anubis RPC, GeckoTerminal, api.adao2.io
 * 체인: Anubis Chain · chainId 6714 (0x1a3a)
 */
window.WSC_OFFICIAL = {
  meta: {
    brand: "W SC",
    dapp: "https://adao2.io",
    api: "https://api.adao2.io/api/v1",
    explorer: "https://browser.anubispace.org",
    rpc: ["https://rpc2.anubispace.org", "https://rpc.anubispace.org"],
    multicall: "0xF53148df52509Bf15Ca7537cd2eE7E61a0eDE655",
    chainId: 6714,
    chainName: "Anubis Chain",
    native: "gasDAI",
    source: "adao2.io assets/index-BPa7axra.js · network 6714 config kge",
    syncedAt: "2026-08-30",
    invitePath: "/#/invite-friends?referrer=",
    aveGwkey: "https://ave.ai/token/0xcb1f55dc842f22e5f1ffcfde83c24b068c887eca-anubis",
    dextoolsAdao2: "https://www.dextools.io/app/anubis/pair-explorer/0xb49e0c3685d9c0a4e4fdf1f56cf567de77b73a0f",
    geckoAdao2: "https://www.geckoterminal.com/anubis/pools/0xb49e0c3685d9c0a4e4fdf1f56cf567de77b73a0f",
    geckoGwkey: "https://www.geckoterminal.com/anubis/pools/0x5ee094d77791956a975c9a64a73ce104d5efb5f1",
    rocketswap: "https://rocketswap.org/",
    bridge: "https://app.anubisbridge.com/",
  },

  fees: {
    ammSwapBps: 30,
    ammNote: "RocketSwap 공식 사이트 표기 0.3% (Uniswap V2 스타일 AMM).",
    adao2: {
      precision: 100000,
      sellFeeRatio: 6000,
      buyFeeRatio: 0,
      sellPct: 6,
      buyPct: 0,
    },
    gwkey: {
      precision: 100000,
      sellFeeRatio: 4000,
      buyFeeRatio: 0,
      sellPct: 4,
      buyPct: 0,
    },
    buyFeeReceiver: "0x6AFA6040bB46f5a3b91CCdC577750053102EEb0d",
    sellFeeReceiver: "0xEa6791324dab986c21E1b70Cc7e6DB5BdE0ba827",
  },

  staking: {
    epochSeconds: 43200,
    rebasesPerYear: 730,
    rewardRateMillionths: 2550,
    apyFormula: "APY = (1 + epoch.distribute / sADAO2.circulatingSupply) ^ 730 − 1",
    apyWhy:
      "공식 DApp은 12시간(43,200초) 에포크마다 리베이스한다. 하루 2회이므로 연 730회 복리. 다음 리베이스율 A = 이번 에포크 분배량 ÷ sADAO2 유통량이고, 화면에 보이는 APY는 (1+A)^730 − 1 이다.",
    minStakeUsd: 100,
    minStakeNote: "기여가치 최소 스테이킹은 DApp이 시가 $100 상당 ADAO2로 환산한다 (100 / marketPrice).",
    longTerms: { 180: 15552000, 360: 31104000, 540: 46656000 },
  },

  ilo: {
    participateRound: 1,
    participateMultBps: 25000,
    importMultBps: 27500,
    nftUnitUsdt: 1000,
    claimTo: "TURBINE",
    claimNote:
      "ILO 「내 청약 내역」에서 청구(claimRelease)하면 자산이 터빈(TURBINE_ADDRESS)으로 넘어간다. 이후 터빈 메뉴에서 silence/redeem 한다.",
  },

  levelOf: {
    fn: "levelOf(address) view returns (uint256)",
    contractKey: "COMMUNITY",
    explain:
      "evelOf는 공식 DApp 소스의 levelOf(address)다. Community 컨트랙트가 멤버마다 저장하는 uint256 원시 직급/깊이 값이다. DAO 화면 CID는 이 값을 V{level} 형태로 보여 준다. 0이면 미가입·미산정, 숫자가 클수록 커뮤니티 트리에서 더 깊은 하위(또는 산정된 등급)다.",
  },

  tokens: {
    ADAO2: { address: "0x7a242e5815c9B406dAb597388F33C83BB0caa79e", decimals: 9, symbol: "ADAO2", name: "Anubis DAO2" },
    SADAO2: { address: "0x16E02aa73DFDDdE1cc8eF8a43D3a0Ba417F985Df", decimals: 9, symbol: "sADAO2", name: "Staked ADAO2" },
    GWKEY: { address: "0xcB1F55dC842f22E5f1fFCfDe83c24B068c887ecA", decimals: 18, symbol: "GWKEY", name: "Governance WKEY" },
    USDT: { address: "0xDfb6a28BC6DC51fed17c27C880F2c66cDd040A3e", decimals: 6, symbol: "USDT", name: "Bridged USDT" },
    DAI: { address: "0x83fd06F0846d9D90B3016bF670Efe2E0B11cDe14", decimals: 18, symbol: "DAI", name: "Anubis DAI" },
    KEYNFT: { address: "0xDA240C4079Ed6B9aBc992f53c2f94Cb3b29949Da", decimals: 0, symbol: "KEY", name: "KEY NFT" },
  },

  pairs: {
    ADAO2_USDT: "0xb49E0c3685D9c0a4E4FdF1f56CF567de77b73a0f",
    GWKEY_USDT: "0x5EE094d77791956a975c9a64a73Ce104D5efB5f1",
  },

  accounts: {
    OPERATOR: "0xab6F54048d890D1fdc04ff6545547FD371Cf949C",
    COMM_ROOT: "0x437380C55d9a154127A7162E808090432c8e65ce",
    BUY_FEE_RECEIVER: "0x6AFA6040bB46f5a3b91CCdC577750053102EEb0d",
    FEE_RECEIVER: "0xEa6791324dab986c21E1b70Cc7e6DB5BdE0ba827",
  },

  contracts: [
    { key: "ADAO2", cat: "토큰", ko: "A-DAO2 가치 토큰", address: "0x7a242e5815c9B406dAb597388F33C83BB0caa79e", note: "Anubis DAO2. 스왑·스테이킹·ILO의 핵심 토큰. decimals 9." },
    { key: "SADAO2", cat: "토큰", ko: "스테이킹 영수증(sADAO2)", address: "0x16E02aa73DFDDdE1cc8eF8a43D3a0Ba417F985Df", note: "일반 스테이킹 인덱스·유통량. APY 분모(circulatingSupply)." },
    { key: "GWKEY", cat: "토큰", ko: "GWKEY 거버넌스 토큰", address: "0xcB1F55dC842f22E5f1fFCfDe83c24B068c887ecA", note: "총발행 21만 개. 거버넌스. 매도 수수료 4%." },
    { key: "USDT", cat: "토큰", ko: "Anubis USDT (브릿지)", address: "0xDfb6a28BC6DC51fed17c27C880F2c66cDd040A3e", note: "decimals 6. 스왑·ILO 기준 스테이블." },
    { key: "DAI", cat: "토큰", ko: "Anubis DAI / gasDAI 기반", address: "0x83fd06F0846d9D90B3016bF670Efe2E0B11cDe14", note: "가스·담보용 DAI." },
    { key: "KEYNFT", cat: "토큰", ko: "KEY NFT", address: "0xDA240C4079Ed6B9aBc992f53c2f94Cb3b29949Da", note: "ILO 누적 1,000 USDT당 1개. 마운트 대상." },
    { key: "ADAO2_USDT", cat: "풀", ko: "ADAO2/USDT 공식 페어", address: "0xb49E0c3685D9c0a4E4FdF1f56CF567de77b73a0f", note: "DApp DAO3_USDT_PAIR. RocketSwap." },
    { key: "GWKEY_USDT", cat: "풀", ko: "GWKEY/USDT 공식 페어", address: "0x5EE094d77791956a975c9a64a73Ce104D5efB5f1", note: "거버넌스 토큰 시세 풀." },
    { key: "ROUTER", cat: "스왑", ko: "스왑 라우터", address: "0x3E412E02B6157fBE80b6C6697f3Ce1142E629019", note: "DApp ROUTER_ADDRESS. getAmountsOut." },
    { key: "FACTORY", cat: "스왑", ko: "페어 팩토리", address: "0xaf6F4e641C86A25518509BC840051A8652Af598A", note: "RocketSwap 팩토리." },
    { key: "STAKING", cat: "스테이킹", ko: "일반 스테이킹", address: "0x269d9f21626eCF1E1A7f5A38b8492b8Ed2B8F89b", note: "에포크·리베이스. epoch()로 APY 산출." },
    { key: "DEMAND", cat: "스테이킹", ko: "디맨드 스테이킹", address: "0x1Ea4415cFf401F353e45986BEaA8CA285A517847", note: "동결·이자. 스테이킹 메뉴 본체." },
    { key: "LONG_180", cat: "장기 스테이킹", ko: "장기 스테이킹 180일", address: "0xeD4f1ECA7881768440bdbCF385cA0d5C15F872FD", note: "15,552,000초." },
    { key: "LONG_360", cat: "장기 스테이킹", ko: "장기 스테이킹 360일", address: "0xEC1b4c507d6F9890DE80974b9FDc90a970d079da", note: "31,104,000초." },
    { key: "LONG_540", cat: "장기 스테이킹", ko: "장기 스테이킹 540일", address: "0xdf3e2663cE6853D2B3D666cFE1E60915d27E1dcB", note: "46,656,000초." },
    { key: "LP_STAKING", cat: "스테이킹", ko: "LP 스테이킹", address: "0xd4aeDDadb50f80630d0c9CDE22Fc54827b1d4226", note: "유동성 스테이킹." },
    { key: "STAKED_FACADE", cat: "기여가치", ko: "스테이킹 수량 파사드", address: "0x07Be3123F867b143fF535eA7c189B4237793DB89", note: "getStakedAmount(user) — 기여가치 현재 스테이킹." },
    { key: "TURBINE", cat: "터빈", ko: "터빈 (ILO 청구 도착지)", address: "0xed5DDeC6a20214aC8C6fd79Fb087efb4eEc46782", note: "ILO 청구·이자 청구가 여기로 온다. turbineBal / silence / redeemSilence." },
    { key: "ILO", cat: "ILO", ko: "ILO 청약", address: "0x65ceF30Eae50cA5f6E26e8bFb85d0dc3F0deeB46", note: "participate / claimRelease / claimNFT. 청구 시 터빈으로 이동." },
    { key: "LINEAR", cat: "ILO", ko: "ILO 선형 릴리스", address: "0x29d46869189D941Ec9C8B02f62A4FC08b7Ac08e6", note: "LINEAR_RELEASE_ADDRESS." },
    { key: "NFT_MOUNT", cat: "NFT", ko: "NFT 마운트", address: "0x1042e42B4b6989d6162887bC22c100695177a57C", note: "60일(5,184,000초) 단방향 마운트." },
    { key: "COMMUNITY", cat: "친구초대", ko: "커뮤니티·레퍼럴", address: "0xA9a18832dcDaA9b7988542B304b010C45E701cE3", note: "referrerOf / levelOf / referralsLength / join. 프록시." },
    { key: "COMM_IMPL", cat: "친구초대", ko: "커뮤니티 구현체", address: "0x6E967A9426A4f76d59c7A2fD30FF6Dc0F7187115", note: "Community 프록시 implementation." },
    { key: "DAO_REWARD", cat: "DAO", ko: "DAO 리워드", address: "0xfA77B12EF1D8aB857f9662ff15CF880B76f72fdF", note: "claimable / rewardOf. CID와 함께 표시." },
    { key: "MINT_REWARD", cat: "기여가치", ko: "민트 기여 보상", address: "0x7ca61e841caB2533E1A60BD98f089fC117cd3f21", note: "기여 보상 claimable." },
    { key: "TREASURY", cat: "프로토콜", ko: "트레저리", address: "0x1a809C7190AA48589DF988527b7F5440600ad91a", note: "supplied / excessReserves." },
    { key: "DISTRIBUTOR", cat: "프로토콜", ko: "리베이스 디스트리뷰터", address: "0x997d14EaC8EFAcaCA9530FddA90d7402cfB64F20", note: "에포크 보상 분배." },
    { key: "ACCOUNTING", cat: "수익지갑", ko: "어카운팅·수익지갑", address: "0x6c8922eA6e8d363FDFC944e4E55E2255FcD70EBe", note: "출금·매도 한도, yieldAprBps." },
    { key: "BONDINGCALC", cat: "본드", ko: "본드 계산기", address: "0x0d9D415eda177986AAFA122b4acf84898E4e4088", note: "BONDINGCALC_ADDRESS." },
    { key: "LP_BOND_180", cat: "본드", ko: "LP 본드 180일", address: "0xBA86d29AEa90FB0e3E14735794C675Ff4526ff37", note: "" },
    { key: "LP_BOND_360", cat: "본드", ko: "LP 본드 360일", address: "0x795946D242EB24c5273d8F959A66574f3004A7E1", note: "" },
    { key: "LP_BOND_540", cat: "본드", ko: "LP 본드 540일", address: "0x146Ee4Aa403c1C529DF504C1EC92E66D6EE9C3E3", note: "" },
    { key: "BURN_BOND", cat: "본드", ko: "소각 본드", address: "0x8706e52670034D810C3A88E1108a64C588008F11", note: "" },
    { key: "BTC_BOND_180", cat: "본드", ko: "BTC 리저브 본드 180일", address: "0x7d1d61fA4861Ae86B47b5a812056F51b6fEc6a8B", note: "" },
    { key: "BTC_BOND_360", cat: "본드", ko: "BTC 리저브 본드 360일", address: "0x488a66A433e14d7f21129B62958707dAd4Dba77a", note: "" },
    { key: "BTC_BOND_540", cat: "본드", ko: "BTC 리저브 본드 540일", address: "0x8aD987938e01c008090724C98148e52B564d1ff0", note: "" },
    { key: "MULTICALL", cat: "인프라", ko: "Multicall3 (aggregate3)", address: "0xF53148df52509Bf15Ca7537cd2eE7E61a0eDE655", note: "공식 DApp 배치 조회." },
    { key: "OPERATOR", cat: "계정", ko: "오퍼레이터/가디언", address: "0xab6F54048d890D1fdc04ff6545547FD371Cf949C", note: "OPERATOR · FEEDER · ADMIN · GUARDIAN." },
    { key: "COMM_ROOT", cat: "계정", ko: "커뮤니티 루트", address: "0x437380C55d9a154127A7162E808090432c8e65ce", note: "getROOT()와 동일." },
  ],

  legacyBsc: [
    {
      key: "WKEY_BSC",
      cat: "레거시 BSC",
      ko: "구 WebKey (WKEY) BEP-20",
      address: "0x10a81042268c8fd4daaf9c6cb82070b2b30d9bdc",
      note: "BNB Chain. 신규 GWKEY와 별개. 소각 후 GWKEY 획득 경로가 제시됨.",
      explorer: "https://bscscan.com/token/0x10a81042268c8fd4daaf9c6cb82070b2b30d9bdc",
    },
  ],
};

window.WSC_OFFICIAL.byAddress = (function () {
  const map = Object.create(null);
  const add = (row, chain) => {
    map[row.address.toLowerCase()] = { ...row, chain };
  };
  window.WSC_OFFICIAL.contracts.forEach((r) => add(r, "anubis"));
  window.WSC_OFFICIAL.legacyBsc.forEach((r) => add(r, "bsc"));
  Object.values(window.WSC_OFFICIAL.tokens).forEach((t) => {
    if (!map[t.address.toLowerCase()]) {
      add({ key: t.symbol, cat: "토큰", ko: t.name, address: t.address, note: "" }, "anubis");
    }
  });
  return map;
})();
