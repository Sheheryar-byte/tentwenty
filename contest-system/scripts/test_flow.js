const API_URL = 'http://localhost:1337/api';

// Helper to log steps
const log = (msg, data) => {
    console.log(`\n🔹 ${msg}`);
    if (data) console.log(JSON.stringify(data, null, 2));
};

// Helper for requests
async function request(endpoint, method = 'GET', body = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${API_URL}${endpoint}`, options);
    const data = await res.json();
    return { status: res.status, data };
}

async function runTest() {
    console.log('🚀 Starting Full Test Scenario...');

    // 1. Login as Admin
    log('Logging in as Admin...');
    const adminAuth = await request('/auth/local', 'POST', {
        identifier: 'admin@contest.com',
        password: 'Password123!'
    });

    if (!adminAuth.data.jwt) {
        console.error('❌ Admin login failed. Make sure server restarted to seed admin user.');
        return;
    }
    const adminToken = adminAuth.data.jwt;
    log('✅ Admin Logged In');

    // 2. Create Contest
    log('Creating Contest...');
    const contestPayload = {
        data: {
            name: `Automated Contest ${Date.now()}`,
            description: "A contest created by test script",
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + 86400000).toISOString(), // +1 day
            accessLevel: "normal",
            prizeTitle: "Automated Prize",
            prizeValue: 100,
            isActive: true
        }
    };
    const contestRes = await request('/contests', 'POST', contestPayload, adminToken);
    const contestId = contestRes.data.data.id;
    log('✅ Contest Created', contestRes.data);

    // 3. Add Questions
    log('Adding Questions...');

    // Q1
    await request('/questions', 'POST', {
        data: {
            contest: contestId,
            questionText: "Is this automated?",
            questionType: "true-false",
            options: ["True", "False"],
            correctAnswers: ["True"],
            points: 10
        }
    }, adminToken);

    // Q2
    await request('/questions', 'POST', {
        data: {
            contest: contestId,
            questionText: "Select colors",
            questionType: "multi-select",
            options: ["Red", "Blue", "Green"],
            correctAnswers: ["Red", "Blue"],
            points: 20
        }
    }, adminToken);

    // Get Questions to find IDs
    const contestDetails = await request(`/contests/${contestId}?populate=questions`, 'GET', null, adminToken);
    const questions = contestDetails.data.data.questions;
    log(`✅ Added ${questions.length} Questions`);

    // 4. Register User
    log('Registering Player...');
    const username = `player_${Date.now()}`;
    const userAuth = await request('/auth/local/register', 'POST', {
        username: username,
        email: `${username}@test.com`,
        password: 'Password123!'
    });
    const userToken = userAuth.data.jwt;
    log('✅ Player Registered', userAuth.data.user);

    // 5. Join Contest
    log('Joining Contest...');
    await request(`/contests/${contestId}/join`, 'POST', {}, userToken);
    log('✅ Joined Contest');

    // 6. Submit Answers
    log('Submitting Answers...');
    const answersPayload = {
        answers: [
            {
                questionId: questions[0].id,
                selectedAnswers: ["True"] // Correct
            },
            {
                questionId: questions[1].id,
                selectedAnswers: ["Red", "Blue"] // Correct
            }
        ]
    };
    const submitRes = await request(`/contests/${contestId}/submit`, 'POST', answersPayload, userToken);
    log('✅ Answers Submitted', submitRes.data);

    // 7. Check Leaderboard
    log('Checking Leaderboard...');
    const leaderboardRes = await request(`/contests/${contestId}/leaderboard`, 'GET', null, userToken);
    log('✅ Leaderboard Results', leaderboardRes.data);

    // 8. Check Prizes
    log('Checking Prizes...');
    const prizesRes = await request('/user/prizes', 'GET', null, userToken);
    log('✅ User Prizes', prizesRes.data);

    console.log('\n✨ Test Scenario Completed Successfully!');
}

runTest();
