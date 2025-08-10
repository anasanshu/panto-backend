const axios = require('axios');
const qs = require('querystring');

async function listGitHubRepos(token){
  const repos = [];
  let page = 1;
  while(true){
    const r = await axios.get(`https://api.github.com/user/repos`, {
      headers:{ Authorization:`token ${token}`, Accept:'application/vnd.github+json' },
      params:{ per_page:100, page }
    });
    if(r.data.length===0) break;
    repos.push(...r.data);
    if(r.data.length < 100) break;
    page++;
  }
  return repos; // each repo has id, full_name, stargazers_count, default_branch
}

async function getGitHubRepoArchiveStream(owner, repo, ref='HEAD', token){
  const url = `https://api.github.com/repos/${owner}/${repo}/tarball/${ref}`;
  const r = await axios.get(url, { responseType:'stream', headers:{ Authorization:`token ${token}`, Accept:'application/vnd.github+json' }});
  return r.data; // stream of tar.gz
}

// GitLab: projects list: GET https://gitlab.com/api/v4/projects?membership=true&per_page=100
async function listGitLabRepos(token){
  const repos = [];
  let page = 1;
  while(true){
    const r = await axios.get(`https://gitlab.com/api/v4/projects`, {
      headers:{ Authorization:`Bearer ${token}` },
      params:{ membership:true, per_page:100, page }
    });
    if(r.data.length===0) break;
    repos.push(...r.data);
    if(r.data.length < 100) break;
    page++;
  }
  return repos;
}

async function getGitLabRepoArchiveStream(projectIdOrPath, token, format='tar.gz'){
  // GET /projects/:id/repository/archive[.format]
  const url = `https://gitlab.com/api/v4/projects/${encodeURIComponent(projectIdOrPath)}/repository/archive.${format}`;
  const r = await axios.get(url, { responseType:'stream', headers:{ Authorization:`Bearer ${token}` }});
  return r.data;
}

module.exports = { listGitHubRepos, getGitHubRepoArchiveStream, listGitLabRepos, getGitLabRepoArchiveStream };
