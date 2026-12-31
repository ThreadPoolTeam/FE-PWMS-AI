import { CameraOutlined, DeleteOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/features/admin/details/people/person'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { Note } from '@/features/admin/forms/form-field'
import { useChange } from '@/features/admin/forms/use-change'
import { Loader } from '@/shared/loader/loader'
import type { Profile } from '@/shared/profile'
import styles from './picture.module.css'
import { removePicture, uploadPicture } from './profile-api'
import { PICTURE_TYPES, PictureError, squarePicture, type PictureProblem } from './square-picture'

export function Picture({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<PictureProblem>()
  const [asking, setAsking] = useState(false)

  const upload = useChange({ task: t('me.picture.changeTask'), run: uploadPicture })
  const remove = useChange<void, void>({
    task: t('me.picture.removeTask'),
    run: removePicture,
    onDone: () => setAsking(false),
  })

  const choose = async (file: File | undefined) => {
    if (!file) return
    setProblem(undefined)
    try {
      upload.mutate(await squarePicture(file))
    } catch (error) {
      if (!(error instanceof PictureError)) throw error
      setProblem(error.problem)
    }
  }

  return (
    <div className={styles.picture}>
      <Avatar
        name={profile.fullName}
        userId={profile.hasAvatar ? profile.id : undefined}
        version={profile.version}
        size="large"
      />
      <div className={styles.name}>
        <h2>{profile.fullName}</h2>
        <div className={styles.actions}>
          <input
            ref={input}
            type="file"
            hidden
            accept={PICTURE_TYPES}
            aria-label={t('me.picture.choose')}
            onChange={(event) => {
              void choose(event.target.files?.[0])
              // Lets the same file be chosen again.
              event.target.value = ''
            }}
          />
          <Button
            size="small"
            icon={<CameraOutlined aria-hidden />}
            loading={upload.isPending && { icon: <Loader /> }}
            onClick={() => input.current?.click()}
          >
            {t(profile.hasAvatar ? 'me.picture.change' : 'me.picture.add')}
          </Button>
          {profile.hasAvatar && (
            <Button
              size="small"
              type="text"
              icon={<DeleteOutlined aria-hidden />}
              disabled={upload.isPending}
              onClick={() => setAsking(true)}
            >
              {t('me.picture.remove')}
            </Button>
          )}
        </div>
        <Note id="picture-note" error={problem && t(`me.picture.problems.${problem}`)} />
      </div>
      <FitDialog
        open={asking}
        title={t('me.picture.removeTitle')}
        description={t('me.picture.removeEffect')}
        confirm={t('me.picture.remove')}
        pending={remove.isPending}
        onSubmit={() => remove.mutate()}
        onClose={() => setAsking(false)}
      />
    </div>
  )
}
