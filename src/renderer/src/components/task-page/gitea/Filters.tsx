import type { TaskPageComposerActionsModel } from '../use-task-page-composer-actions'
import { useTranslate } from '@/i18n/use-translate'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RailPageRefreshButton } from '@/components/rail-page/RailPageHeader'
import { RailPageFilterButton } from '@/components/rail-page/RailPageToolbar'
import { TaskPageFilterChip } from '../TaskPageFilterChip'
import { TaskPageListBands } from '../ListBands'
import { TaskPageRepositoryScope } from '../RepositoryScope'
import {
  GITEA_INVOLVEMENT_FILTERS,
  GITEA_KIND_FILTERS,
  GITEA_STATE_FILTERS,
  type GiteaInvolvementFilter,
  type GiteaKindFilter,
  type GiteaStateFilter
} from './gitea-task-filters'

export function TaskPageGiteaFilters({
  model
}: {
  model: TaskPageComposerActionsModel
}): React.JSX.Element {
  const t = useTranslate()
  const {
    giteaKind,
    setGiteaKind,
    giteaState,
    setGiteaState,
    giteaInvolvement,
    setGiteaInvolvement,
    giteaLoading,
    refreshGiteaItems
  } = model
  const kindLabels: Record<GiteaKindFilter, string> = {
    issues: t('auto.components.TaskPage.dfc0c79bd8', 'Issues'),
    prs: t('auto.components.TaskPage.137e2a8a01', 'PRs')
  }
  const stateLabels: Record<GiteaStateFilter, string> = {
    open: t('auto.components.TaskPage.giteaStateOpen', 'Open'),
    closed: t('auto.components.TaskPage.giteaStateClosed', 'Closed'),
    all: t('auto.components.TaskPage.giteaStateAll', 'All')
  }
  const involvementLabels: Record<GiteaInvolvementFilter, string> = {
    everyone: t('auto.components.TaskPage.giteaInvolvementEveryone', 'Everyone'),
    assigned: t('auto.components.TaskPage.giteaInvolvementAssigned', 'Assigned to me'),
    created: t('auto.components.TaskPage.giteaInvolvementCreated', 'Created by me')
  }
  return (
    <TaskPageListBands
      model={model}
      scope={<TaskPageRepositoryScope model={model} />}
      actions={
        <RailPageRefreshButton
          label={t('auto.components.TaskPage.giteaRefreshItems', 'Refresh Gitea list')}
          busy={giteaLoading}
          onRefresh={refreshGiteaItems}
        />
      }
      controls={
        <Popover>
          <PopoverTrigger asChild>
            <RailPageFilterButton
              activeCount={
                Number(giteaKind !== 'issues') +
                Number(giteaState !== 'open') +
                Number(giteaInvolvement !== 'everyone')
              }
            />
          </PopoverTrigger>
          <PopoverContent align="end">
            <div className="flex flex-wrap items-center gap-2 p-2">
              <div className="flex flex-wrap gap-2">
                {GITEA_KIND_FILTERS.map((id) => (
                  <TaskPageFilterChip
                    key={id}
                    label={kindLabels[id]}
                    active={giteaKind === id}
                    onSelect={() => setGiteaKind(id)}
                  />
                ))}
              </div>
              <span aria-hidden className="h-4 w-px bg-border/60" />
              <div className="flex flex-wrap gap-2">
                {GITEA_STATE_FILTERS.map((id) => (
                  <TaskPageFilterChip
                    key={id}
                    label={stateLabels[id]}
                    active={giteaState === id}
                    onSelect={() => setGiteaState(id)}
                  />
                ))}
              </div>
              <span aria-hidden className="h-4 w-px bg-border/60" />
              <div className="flex flex-wrap gap-2">
                {GITEA_INVOLVEMENT_FILTERS.map((id) => (
                  <TaskPageFilterChip
                    key={id}
                    label={involvementLabels[id]}
                    active={giteaInvolvement === id}
                    onSelect={() => setGiteaInvolvement(id)}
                  />
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      }
    />
  )
}
