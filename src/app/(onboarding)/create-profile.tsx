import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Check, MapPin, Save, User } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInputInstance } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { InlineMessage } from '@/components/Feedback';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { SUBJECTS } from '@/data/seed';
import type { Role } from '@/data/types';
import { pickProfilePhoto } from '@/features/profile/photo';
import { demoDraftFor, isLearner, LEARNER_CLASSES, roleLabel, toProfile, validateProfile, type ProfileDraft, type ProfileErrors } from '@/features/profile/rules';
import { useAppStore } from '@/features/store/AppStore';
import { colors, layout, radii, spacing, type } from '@/theme';

const ROLES: Role[] = ['parent', 'student', 'tutor'];

export default function CreateProfile() {
  const params = useLocalSearchParams<{ role?: string; mode?: string }>();
  const { snapshot, saveProfile } = useAppStore();
  const editing = params.mode === 'edit' && !!snapshot.profile;
  const role: Role = editing ? snapshot.profile!.role : ROLES.includes(params.role as Role) ? (params.role as Role) : 'parent';
  const [draft, setDraft] = useState<ProfileDraft>(() =>
    editing
      ? { name: snapshot.profile!.name, classOrQualification: snapshot.profile!.classOrQualification, subjects: [...snapshot.profile!.subjects], location: snapshot.profile!.location, photoUri: snapshot.profile!.photoUri }
      : demoDraftFor(role),
  );
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const locationRef = useRef<TextInputInstance>(null);
  const learner = isLearner(role);

  const update = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key as keyof ProfileErrors]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleSubject = (s: string) =>
    update('subjects', draft.subjects.includes(s) ? draft.subjects.filter((x) => x !== s) : [...draft.subjects, s]);

  const changePhoto = async () => {
    setPhotoMsg(null);
    const result = await pickProfilePhoto();
    if ('uri' in result) update('photoUri', result.uri);
    else if ('error' in result) setPhotoMsg(result.error);
  };

  const submit = async () => {
    if (saving) return;
    const found = validateProfile(role, draft);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setSaveError(null);
    try {
      await saveProfile(toProfile(role, draft));
      if (editing) router.back();
      else router.replace('/home');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save your profile.');
      setSaving(false);
    }
  };

  return (
    <Screen
      maxWidth={layout.maxForm + 160}
      header={<AppHeader title={editing ? 'Edit Profile' : 'Create Profile'} subtitle={`${roleLabel(role)} account`} fallbackHref={editing ? '/profile' : '/welcome'} />}
      footer={<Button label="Save Profile" icon={Save} onPress={submit} loading={saving} testID="save-profile" />}
    >
      <Card style={styles.photoCard}>
        <Avatar uri={draft.photoUri} portrait={draft.photoUri ? undefined : role === 'student' ? 'student-kavin' : role === 'parent' ? 'parent-anitha' : undefined} name={draft.name || roleLabel(role)} size={104} />
        <View style={styles.photoText}>
          <Text style={type.heading}>Profile photo</Text>
          <Text style={type.caption}>{draft.photoUri ? 'Your photo is saved on this device.' : 'Using the default avatar. Add your own photo anytime.'}</Text>
          <Button label={draft.photoUri ? 'Change photo' : 'Add photo'} icon={Camera} variant="secondary" onPress={changePhoto} compact testID="change-photo" />
          {draft.photoUri ? <Button label="Use default avatar" variant="ghost" compact onPress={() => update('photoUri', null)} /> : null}
        </View>
      </Card>
      {photoMsg ? <InlineMessage tone="info" text={photoMsg} /> : null}

      <Card style={styles.form}>
        <TextField label="Name" icon={User} value={draft.name} onChangeText={(v) => update('name', v)} error={errors.name} placeholder="Your full name" autoComplete="name" returnKeyType="next" testID="field-name" />

        {learner ? (
          <View style={styles.group}>
            <Text style={type.label}>{role === 'parent' ? 'Child’s Class' : 'Class'}</Text>
            <View style={styles.wrapChips}>
              {LEARNER_CLASSES.map((c) => (
                <Chip key={c} label={c.replace('Class ', '')} selected={draft.classOrQualification === c} onPress={() => update('classOrQualification', c)} testID={`class-${c.replace(' ', '-')}`} />
              ))}
            </View>
            {errors.classOrQualification ? <Text style={styles.error}>{errors.classOrQualification}</Text> : null}
          </View>
        ) : (
          <TextField label="Qualification" value={draft.classOrQualification} onChangeText={(v) => update('classOrQualification', v)} error={errors.classOrQualification} placeholder="e.g. M.Sc Physics, B.Ed" testID="field-qualification" />
        )}

        <View style={styles.group}>
          <Text style={type.label}>{learner ? 'Subjects needed' : 'Subjects you teach'}</Text>
          <View style={styles.wrapChips}>
            {SUBJECTS.map((s) => (
              <Chip key={s} label={s} icon={draft.subjects.includes(s) ? Check : undefined} selected={draft.subjects.includes(s)} onPress={() => toggleSubject(s)} testID={`subject-${s.replace(' ', '-')}`} />
            ))}
          </View>
          {errors.subjects ? <Text style={styles.error}>{errors.subjects}</Text> : null}
        </View>

        <TextField ref={locationRef} label="Location" icon={MapPin} value={draft.location} onChangeText={(v) => update('location', v)} error={errors.location} placeholder="Area, City" returnKeyType="done" onSubmitEditing={submit} testID="field-location" />
      </Card>
      {!editing ? <Text style={[type.caption, { textAlign: 'center' }]}>Demo details are pre-filled. Edit anything before saving.</Text> : null}
      {saveError ? <InlineMessage text={saveError} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, flexWrap: 'wrap' },
  photoText: { flex: 1, minWidth: 180, gap: spacing.sm, alignItems: 'flex-start' },
  form: { gap: spacing.lg },
  group: { gap: spacing.sm },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { ...type.caption, color: colors.danger },
  radius: { borderRadius: radii.md },
});
