const [owner] = process.env.GITHUB_REPOSITORY.split("/");

const { data } = await github.repos.listForOrg({ org: owner });
let repos = data.repos.filter(
  (repo) => repo.custom_properties["is-plugin"] == "true",
);

pluginVersions = new Map();

await repos.forEach(async (repo) => {
  baseName = repo.custom_properties["plugin-base"];
  const { data } = await github.repos.getLatestRelease({
    repo: repo.name,
    owner: repo.owner.login,
  });

  tag = data.tag_name;
  asset = data.assets.filter((asset) =>
    asset.name.startsWith(`${baseName}/${baseName}.php`),
  )[0];

  pluginVersions.set(`${baseName}/${baseName}.php`, {
    version: tag,
    package: asset.browser_download_url,
  });
});

return Object.fromEntries(pluginVersions);
