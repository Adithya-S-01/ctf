require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Team = require('./models/Team.js');
const Challenge = require('./models/Challenge.js');

// Generate 50 teams for the competition
const generateTeams = () => {
  const teams = [];
  for (let i = 1; i <= 50; i++) {
    teams.push({
      username: `team${i.toString().padStart(2, '0')}`,
      password: `ctf2024_team${i}`
    });
  }
  return teams;
};

const challengesToCreate = [
  {
    challengeId: 1,
    name:'Initiation Rite',
    description: 'M2 has linked up with Nisbot\'s command center. Before we can proceed, we need to bring you, our third teammate, online. Run the initiation program to establish the link. In the webshell, run: curl http://host.docker.internal:5000/files/initiate -o initiate',
    category: 'General',
    difficulty: 'Welcome',
    points: 0,
    flag: 'flag{w3lc0me_t0_th3_r3scu3_m1ss10n}',
    downloadFile:'initiate',
    position: { top: '25%', left: '65%' }
  },
  {
    challengeId: 2,
    name: 'Ghost in the Drive',
    description: 'M1 wiped the ship\'s logs to cover its tracks! The data might still be lingering on this damaged drive image. Find the deleted log file to uncover M1\'s next move.',
    category: 'Forensics',
    difficulty: 'Easy',
    points: 25,
    flag: 'flag{d3l3t3d_d4t4_n3v3r_d13s}',
    downloadFile:'usb_drive.dd.vhd',
    position: { top: '45%', left: '70%' }
  },
  {
    challengeId: 3,
    name: 'Unfiltered Ping',
    description: 'The logs point to this basic Network Diagnostic Tool. It\'s our only way into M1\'s command server. It looks simple... maybe too simple.',
    category: 'Web Security',
    difficulty: 'Medium',
    points: 100,
    flag: 'flag{n3v3r_tru5t_u53r_1nput}',
    downloadFile:'',
    position: { top: '65%', left: '80%' }
  },
  {
    challengeId: 4,
    name: 'The Cookie Jar',
    description: 'While exploring the server, you found a secondary login portal. Access is controlled by a session cookie. M1 seems to think nobody would check what\'s inside the cookie jar.',
    category: 'Web Security',
    difficulty: 'Medium',
    points: 100,
    flag: 'flag{h1dd3n_1n_pl41n_s1ght}',
    downloadFile:'',
    position: { top: '80%', left: '72%' }
  }
  // Add more challenges as needed
];

const deployDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected for production deployment.");

    // Clear existing data
    await Team.deleteMany({});
    await Challenge.deleteMany({});
    console.log("Existing data cleared.");

    // Create teams
    const teamsToCreate = generateTeams();
    const createdTeams = await Promise.all(
      teamsToCreate.map(async (teamData) => {
        const salt = await bcrypt.genSalt(10); 
        const hashedPassword = await bcrypt.hash(teamData.password, salt);
        return {
          username: teamData.username,
          password: hashedPassword 
        };
      })
    );

    await Team.insertMany(createdTeams);
    console.log(`${createdTeams.length} teams have been successfully created!`);

    // Create challenges
    await Challenge.insertMany(challengesToCreate);
    console.log(`${challengesToCreate.length} challenges have been successfully created!`);

    console.log("\n=== TEAM CREDENTIALS ===");
    teamsToCreate.forEach(team => {
      console.log(`Username: ${team.username} | Password: ${team.password}`);
    });

  } catch (error) {
    console.error("Error during production deployment:", error);
  } finally {
    mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

deployDatabase();