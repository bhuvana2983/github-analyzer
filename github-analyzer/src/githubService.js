const axios = require('axios');
require('dotenv').config();

const githubAPI = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github.v3+json',
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `token ${process.env.GITHUB_TOKEN}`,
    }),
  },
});

const fetchGitHubProfile = async (username) => {
  // Fetch user profile
  const { data: user } = await githubAPI.get(`/users/${username}`);

  // Fetch repositories
  const { data: repos } = await githubAPI.get(
    `/users/${username}/repos?per_page=100&sort=stars`
  );

  // Calculate total stars
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  // Most used language
  const languageCount = {};
  repos.forEach((repo) => {
    if (repo.language) {
      languageCount[repo.language] = (languageCount[repo.language] || 0) + 1;
    }
  });
  const mostUsedLanguage = Object.keys(languageCount).sort(
    (a, b) => languageCount[b] - languageCount[a]
  )[0] || null;

  // Top 5 repos by stars
  const topRepos = repos
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      url: repo.html_url,
    }));

  return {
    username: user.login,
    name: user.name,
    bio: user.bio,
    avatar_url: user.avatar_url,
    location: user.location,
    email: user.email,
    blog: user.blog,
    company: user.company,
    public_repos: user.public_repos,
    public_gists: user.public_gists,
    followers: user.followers,
    following: user.following,
    total_stars: totalStars,
    most_used_language: mostUsedLanguage,
    top_repos: JSON.stringify(topRepos),
    github_url: user.html_url,
    account_created_at: user.created_at,
  };
};

module.exports = { fetchGitHubProfile };
