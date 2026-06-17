const { pool } = require('./db');
const { fetchGitHubProfile } = require('./githubService');

// POST /api/analyze/:username — Fetch from GitHub and store in MySQL
const analyzeProfile = async (req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).json({ success: false, message: 'Username is required' });
  }

  try {
    const profileData = await fetchGitHubProfile(username);

    const upsertQuery = `
      INSERT INTO github_profiles 
        (username, name, bio, avatar_url, location, email, blog, company,
         public_repos, public_gists, followers, following, total_stars,
         most_used_language, top_repos, github_url, account_created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        bio = VALUES(bio),
        avatar_url = VALUES(avatar_url),
        location = VALUES(location),
        email = VALUES(email),
        blog = VALUES(blog),
        company = VALUES(company),
        public_repos = VALUES(public_repos),
        public_gists = VALUES(public_gists),
        followers = VALUES(followers),
        following = VALUES(following),
        total_stars = VALUES(total_stars),
        most_used_language = VALUES(most_used_language),
        top_repos = VALUES(top_repos),
        github_url = VALUES(github_url),
        updated_at = CURRENT_TIMESTAMP
    `;

    await pool.query(upsertQuery, [
      profileData.username,
      profileData.name,
      profileData.bio,
      profileData.avatar_url,
      profileData.location,
      profileData.email,
      profileData.blog,
      profileData.company,
      profileData.public_repos,
      profileData.public_gists,
      profileData.followers,
      profileData.following,
      profileData.total_stars,
      profileData.most_used_language,
      profileData.top_repos,
      profileData.github_url,
      profileData.account_created_at,
    ]);

    return res.status(200).json({
      success: true,
      message: `Profile for ${username} analyzed and stored successfully`,
      data: { ...profileData, top_repos: JSON.parse(profileData.top_repos) },
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ success: false, message: `GitHub user '${username}' not found` });
    }
    console.error('Error analyzing profile:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// GET /api/profiles — Get all stored profiles
const getAllProfiles = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, name, avatar_url, location, public_repos, followers, following, total_stars, most_used_language, github_url, analyzed_at, updated_at FROM github_profiles ORDER BY analyzed_at DESC'
    );
    return res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error('Error fetching profiles:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/profiles/:username — Get single profile
const getProfile = async (req, res) => {
  const { username } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM github_profiles WHERE username = ?',
      [username]
    );
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Profile for '${username}' not found. Use POST /api/analyze/${username} to analyze first.`,
      });
    }
    const profile = rows[0];
    if (profile.top_repos) {
      profile.top_repos = JSON.parse(profile.top_repos);
    }
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error('Error fetching profile:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// DELETE /api/profiles/:username — Delete a profile
const deleteProfile = async (req, res) => {
  const { username } = req.params;
  try {
    const [result] = await pool.query(
      'DELETE FROM github_profiles WHERE username = ?',
      [username]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: `Profile '${username}' not found` });
    }
    return res.status(200).json({ success: true, message: `Profile '${username}' deleted successfully` });
  } catch (error) {
    console.error('Error deleting profile:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { analyzeProfile, getAllProfiles, getProfile, deleteProfile };
