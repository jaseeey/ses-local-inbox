# Contributing

PRs are welcomed! To get started developing:
1. Install Node.js and NPM
2. Install dependencies with `npm install`
3. Run `npm start` to run the server
4. Run `npm test` to run tests with Jest

You can run `FILL_DEMO=true npm run test -- 'test/demo.test.ts'` to populate sample data into your locally running server.

## Releases

The last two digits of the version are this fork's own release number, and everything before them is the aws-ses-v2-local version it is based on:

| aws-ses-v2-local | This fork |
| - | - |
| 2.11.0 | 2.11.1, 2.11.2 and so on |
| 2.11.1 | 2.11.101, 2.11.102 and so on |
| 2.12.0 | 2.12.1, 2.12.2 and so on |

To release changes made in this fork:
1. Run `npm version patch --no-git-tag-version` and commit the change
2. Merge it into `master`

GitHub Actions then runs the tests, publishes the version to npm, and creates the tag and GitHub release. Pushes that do not change the version are tested but not released.

## Bringing in changes from the original

1. Add the original as a remote, if you have not already: `git remote add upstream https://github.com/domdomegg/aws-ses-v2-local.git`
2. Run `git fetch upstream --no-tags` and `git merge upstream/master`
3. In `package.json`, keep this fork's `name`, `repository` and `publishConfig`
4. Set the version from the table above, starting again from release 1. For the original's 2.11.1, run `npm version 2.11.101 --no-git-tag-version`
5. Merge into `master` to release
