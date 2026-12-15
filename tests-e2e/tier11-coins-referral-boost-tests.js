const TestClient = require('./test-client');

async function runTier11Tests() {
  console.log('\n=== RUNNING TIER 11: COINS WALLET, REFERRAL REWARDS & BOOST TESTS ===\n');
  const referrerClient = new TestClient('http://localhost:5000');
  const referredClient = new TestClient('http://localhost:5000');
  const thirdClient = new TestClient('http://localhost:5000');
  const unauthClient = new TestClient('http://localhost:5000');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    const ts = Date.now().toString(36);

    // 1. Security: Wallet endpoint requires authentication
    const unauthWallet = await unauthClient.get('/api/v1/coins/wallet');
    assert(unauthWallet.status === 401, 'Unauthenticated GET /api/v1/coins/wallet returns 401');

    // 2. Register User A (Referrer) without a referral code -> gets 25 default coins
    const emailA = `ref_a_${ts}@example.com`;
    const phoneA = '9771' + Math.floor(100000 + Math.random() * 900000);
    await referrerClient.post('/api/v1/auth/register/request-otp', {
      email: emailA,
      name: 'Referrer Alice',
    });
    const regA = await referrerClient.post('/api/v1/auth/register/verify', {
      email: emailA,
      otp: '123456',
      password: 'Password123!',
      mobile: phoneA,
      name: 'Referrer Alice',
      profileType: 'Creator',
    });

    assert(regA.status === 200 && regA.data?.success, 'User A registered via email OTP + verify');
    assert(regA.data?.data?.user?.coins === 25, 'User A starts with 25 default coins without referral');
    const refCodeA = regA.data?.data?.user?.referralCode;
    assert(typeof refCodeA === 'string' && refCodeA.length >= 5, 'User A received a unique referralCode');
    referrerClient.setToken(regA.data.data.token);

    // 3. Validate referral code endpoint (public)
    const valRes = await unauthClient.get(`/api/v1/coins/referral/${encodeURIComponent(refCodeA)}`);
    assert(
      valRes.status === 200 && valRes.data?.data?.valid === true && valRes.data?.data?.referrerName === 'Referrer Alice',
      'Public referral validation returns valid=true and referrerName'
    );

    const invalidValRes = await unauthClient.get('/api/v1/coins/referral/NONEXISTENT999');
    assert(invalidValRes.status === 200 && invalidValRes.data?.data?.valid === false, 'Invalid referral code returns valid=false');

    // 4. Register User B using User A's referral code -> User B gets 25 coins, User A gets +25 coins (total 50)
    const emailB = `ref_b_${ts}@example.com`;
    const phoneB = '9772' + Math.floor(100000 + Math.random() * 900000);
    await referredClient.post('/api/v1/auth/register/request-otp', {
      email: emailB,
      name: 'Referred Bob',
    });
    const regB = await referredClient.post('/api/v1/auth/register/verify', {
      email: emailB,
      otp: '123456',
      password: 'Password123!',
      mobile: phoneB,
      name: 'Referred Bob',
      profileType: 'Creator',
      referralCode: refCodeA,
    });
    assert(regB.status === 200 && regB.data?.data?.user?.coins === 25, 'Referred User B starts with 25 default coins');
    referredClient.setToken(regB.data.data.token);

    const walletA = await referrerClient.get('/api/v1/coins/wallet');
    assert(
      walletA.status === 200 && walletA.data?.data?.coins === 50 && walletA.data?.data?.referralCount === 1,
      'Referrer User A earned +25 coins (balance = 50, referralCount = 1)'
    );
    assert(
      Array.isArray(walletA.data?.data?.transactions) &&
        walletA.data.data.transactions.some((t) => t.type === 'referral_reward' && t.amount === 25),
      'Referrer wallet records referral_reward (+25) CoinTransaction'
    );

    // 5. Register User C (no referral) and create two public posts/reels (one video reel, one image post)
    const emailC = `ref_c_${ts}@example.com`;
    const phoneC = '9773' + Math.floor(100000 + Math.random() * 900000);
    await thirdClient.post('/api/v1/auth/register/request-otp', {
      email: emailC,
      name: 'Creator Charlie',
    });
    const regC = await thirdClient.post('/api/v1/auth/register/verify', {
      email: emailC,
      otp: '123456',
      password: 'Password123!',
      mobile: phoneC,
      name: 'Creator Charlie',
      profileType: 'Creator',
    });
    thirdClient.setToken(regC.data.data.token);

    const unboostedPostRes = await thirdClient.post('/api/v1/reels', {
      caption: `Normal unboosted post ${ts}`,
      mediaType: 'image',
      videoUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
      visibility: 'public',
    });
    assert(unboostedPostRes.status === 201, 'Creator Charlie created public image post');
    const charliePostId = unboostedPostRes.data?.data?._id;

    const bobOwnReelRes = await referredClient.post('/api/v1/reels', {
      caption: `Bob own video reel ${ts}`,
      mediaType: 'video',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      durationSeconds: 15,
      visibility: 'public',
    });
    assert(bobOwnReelRes.status === 201, 'Bob created public video reel');
    const bobReelId = bobOwnReelRes.data?.data?._id;

    // 6. Unauthenticated boost is rejected
    const unauthBoost = await unauthClient.post(`/api/v1/reels/${charliePostId}/boost`, {});
    assert(unauthBoost.status === 401, 'Unauthenticated boost request returns 401');

    // 7. User A boosts SOMEONE ELSE's image post (Charlie's post) for 25 coins (50 -> 25)
    const boostOtherRes = await referrerClient.post(`/api/v1/reels/${charliePostId}/boost`, {});
    assert(
      boostOtherRes.status === 200 &&
        boostOtherRes.data?.data?.coins === 25 &&
        boostOtherRes.data?.data?.reel?.isBoosted === true &&
        boostOtherRes.data?.data?.reel?.boostCount === 1,
      'User A boosted another creator post (-25 coins, remaining = 25, boostCount = 1)'
    );

    // 8. User B boosts their OWN video reel for 25 coins (25 -> 0)
    const boostOwnRes = await referredClient.post(`/api/v1/reels/${bobReelId}/boost`, {});
    assert(
      boostOwnRes.status === 200 &&
        boostOwnRes.data?.data?.coins === 0 &&
        boostOwnRes.data?.data?.reel?.isBoosted === true,
      'User B boosted their own video reel (-25 coins, remaining = 0)'
    );

    // 9. Boosting again with 0 coins fails cleanly with INSUFFICIENT_COINS (400)
    const insufficientRes = await referredClient.post(`/api/v1/reels/${charliePostId}/boost`, {});
    assert(
      insufficientRes.status === 400 &&
        insufficientRes.data?.code === 'INSUFFICIENT_COINS' &&
        insufficientRes.data?.data?.currentCoins === 0,
      'Boosting with < 25 coins returns 400 INSUFFICIENT_COINS'
    );

    // 10. Feed ranking: Boosted posts appear with isBoosted=true and rank higher than unboosted baseline
    const aliceReelRes = await referrerClient.post('/api/v1/reels', {
      caption: `Alice unboosted reel ${ts}`,
      mediaType: 'video',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      durationSeconds: 15,
      visibility: 'public',
    });
    const aliceUnboostedId = aliceReelRes.data?.data?._id;

    const feedRes = await unauthClient.get('/api/v1/reels/feed?limit=50');
    const feedReels = feedRes.data?.data?.reels || [];
    const boostedEntry = feedReels.find((r) => String(r._id) === String(charliePostId));
    const unboostedEntry = feedReels.find((r) => String(r._id) === String(aliceUnboostedId));
    assert(
      Boolean(boostedEntry && boostedEntry.isBoosted === true && boostedEntry.boostCount >= 1),
      'Feed returns isBoosted=true and boostCount on boosted post'
    );
    assert(
      Boolean(
        boostedEntry &&
          unboostedEntry &&
          boostedEntry.algorithmicScore > unboostedEntry.algorithmicScore
      ),
      'Boosted post has strictly higher algorithmicScore than unboosted post'
    );

    // 11. Creator notification sent when someone else boosted their post
    const notifRes = await thirdClient.get('/api/v1/notifications');
    const notifs = notifRes.data?.data?.notifications || [];
    assert(
      notifs.some((n) => n.type === 'boost' && String(n.entityId) === String(charliePostId)),
      'Post owner received a boost notification when another user boosted their post'
    );
  } catch (error) {
    console.error('Tier 11 Error:', error);
    failed++;
  }

  console.log(`\nTier 11 Results: ${passed} Passed, ${failed} Failed`);
  return { passed, failed };
}

module.exports = runTier11Tests;
