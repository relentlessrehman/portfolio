import ContributionSkyline from '#/components/ui/contribution-skyline'
import {
  PORTFOLIO_COMMIT_DAYS,
  PORTFOLIO_COMMIT_END_DATE,
  PORTFOLIO_CONTRIBUTION_TOTAL,
  PORTFOLIO_GITHUB_STATS,
  PORTFOLIO_GITHUB_USERNAME,
  getSprintLabel,
} from '#/features/portfolio-v3/config/commitData'
import { CountUpMetric } from '../CountUpMetric'
import { SplitHeading } from '../SplitHeading'

export function ProofSection({ reducedMotion }: { reducedMotion: boolean }) {
  const formattedEndDate = PORTFOLIO_COMMIT_END_DATE.toLocaleDateString(
    'en-US',
    {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    },
  )

  return (
    <section className="beat" id="b1">
      <div className="v3-wrap full-interact">
        <div className="v3-split v3-split-proof">
          <div>
            <div className="big-num" data-px=".05">
              <CountUpMetric
                value={PORTFOLIO_CONTRIBUTION_TOTAL}
                reducedMotion={reducedMotion}
              />
            </div>
            <SplitHeading size="md" text="Engineering Activity" />
            <p className="v3-lede r" style={{ ['--d' as string]: '0.24s' }}>
              A record of consistent development, experimentation, and
              open-source work across the 52 weeks ending {formattedEndDate}.
            </p>
            <div className="v3-specs r" style={{ ['--d' as string]: '0.32s' }}>
              <div className="v3-spec-item">
                <strong>{PORTFOLIO_GITHUB_STATS.publicRepos}</strong>
                <span>Public repositories</span>
              </div>
              <div className="v3-spec-item">
                <strong>{PORTFOLIO_GITHUB_STATS.longestStreakDays} days</strong>
                <span>Longest streak</span>
              </div>
              <div className="v3-spec-item">
                <strong>{PORTFOLIO_GITHUB_STATS.peakDayCount}</strong>
                <span>Peak day ({PORTFOLIO_GITHUB_STATS.peakDayDate})</span>
              </div>
            </div>
          </div>

          <div className="r" style={{ ['--d' as string]: '0.26s', minWidth: 0 }}>
            <ContributionSkyline
              title={`GitHub Contributions (${PORTFOLIO_GITHUB_USERNAME})`}
              data={PORTFOLIO_COMMIT_DAYS}
              endDate={PORTFOLIO_COMMIT_END_DATE}
              noun={['contribution', 'contributions']}
              defaultSkyline={false}
              autoplay={!reducedMotion}
              sound={false}
              getContextLabel={getSprintLabel}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
