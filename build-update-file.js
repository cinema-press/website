const { Octokit } = require("@octokit/rest");
const fs = require("fs");

const octokit = new Octokit({});

octokit.repos
  .listForOrg({
    org: process.env.GITHUB_ORG,
    type: "public",
  })
  .then(({ data }) => {
    repos = data;
    currentVersions = new Map();

    repos
      .filter((repo) => repo.custom_properties["is-plugin"] == "true")
      .forEach((repo) => {
        baseName = repo.custom_properties["plugin-base"];

        octokit.repos
          .getLatestRelease({
            repo: repo.name,
            owner: repo.owner.login,
          })
          .then(({ data }) => {
            tag = data.tag_name;
            asset = data.assets.filter((asset) =>
              asset.name.startsWith(`${baseName}.${tag}`),
            )[0];
            currentVersions.set(`${baseName}/${baseName}.php`, {
              version: tag,
              package: asset.browser_download_url,
            });
          })
          .then(() => {
            content = JSON.stringify(Object.fromEntries(currentVersions));
            fs.mkdirSync("static/wordpress", { recursive: true });
            fs.writeFileSync("static/wordpress/plugins.json", content);
          });
      });
  });

/*
repos = octokit.repos
  .listForOrg({
    org: process.env.GITHUB_ORG,
    type: "public",
  })
  .then(({ data }) => {
    pluginRepositories = [];

    data.forEach((repo) => {
      if (repo.custom_properties["is-plugin"] == "true") {
        pluginRepositories.push(repo);
      }
    });

    pluginRepositories.forEach((repo) => {
      baseName = repo.custom_properties["plugin-base"];
      release = octokit.repos
        .getLatestRelease({
          owner: repo.owner.login,
          repo: repo.name,
        })
        .then(({ release }) => {});
    });
  });

console.log(currentVersions);*/
