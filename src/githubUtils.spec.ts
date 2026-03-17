import { describe, expect, test, vi } from 'vitest'
import { getCommitsForPR } from './githubUtils.js'

describe('getCommitsForPR', () => {
	test('fetches all commit pages for a pull request', async () => {
		const paginate = vi.fn().mockResolvedValue([
			{ sha: 'a'.repeat(40), parents: [{ sha: 'root' }] },
			{ sha: 'b'.repeat(40), parents: [{ sha: 'root' }, { sha: 'other' }] },
			{ sha: 'c'.repeat(40), parents: [] },
			{ sha: 'd'.repeat(40) },
		])

		const listCommits = vi.fn()
		const octokit = {
			paginate,
			rest: {
				pulls: {
					listCommits,
				},
			},
		} as any

		const commits = await getCommitsForPR(octokit, 'nextcloud', 'backportbot', 42)

		expect(paginate).toHaveBeenCalledWith(listCommits, {
			owner: 'nextcloud',
			repo: 'backportbot',
			pull_number: 42,
			per_page: 100,
		})
		expect(commits).toEqual([
			'a'.repeat(40),
			'c'.repeat(40),
			'd'.repeat(40),
		])
	})
})