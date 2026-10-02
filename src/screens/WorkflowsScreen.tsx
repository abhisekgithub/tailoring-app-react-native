import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useFocusEffect } from '@react-navigation/native';

import MtInput from '@/components/MtInput';
import MtButton from '@/components/MtButton';
import { COLORS } from 'const/colors';
import {
  assignSkills,
  createSkill,
  createWorkflow,
  listSkills,
  listWorkflows,
} from '@/service/workflowService';
import { listUsers } from '@/service/userService';
import { API_ENDPOINTS } from 'const/appConfig';

export default function WorkflowsScreen() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [skillName, setSkillName] = useState('');
  const [wfName, setWfName] = useState('');
  const [stages, setStages] = useState<{ name: string; requiredSkillId: number | null }[]>([
    { name: 'Cutting', requiredSkillId: null },
  ]);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [selectedSkillIds, setSelectedSkillIds] = useState<number[]>([]);

  const reload = useCallback(() => {
    Promise.all([listWorkflows(), listSkills(), listUsers(API_ENDPOINTS.listWorkers)]).then(
      ([w, s, wk]) => {
        setWorkflows(Array.isArray(w) ? w : []);
        setSkills(Array.isArray(s) ? s : []);
        setWorkers(Array.isArray(wk) ? wk : []);
      },
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.section}>Skills</Text>
      <MtInput
        placeholder="New skill name"
        value={skillName}
        onChangeText={setSkillName}
        style={{ backgroundColor: COLORS.background }}
      />
      <MtButton
        title="Create Skill"
        onPress={async () => {
          try {
            await createSkill(skillName);
            setSkillName('');
            reload();
          } catch (e: any) {
            Alert.alert('Error', e?.response?.data?.message || e?.message);
          }
        }}
      />
      <FlatList
        data={skills}
        keyExtractor={(item) => String(item.skillId)}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <Text style={styles.skill}>
            #{item.skillId} {item.name}
          </Text>
        )}
      />

      <Text style={styles.section}>Create Workflow</Text>
      <MtInput
        placeholder="Workflow name"
        value={wfName}
        onChangeText={setWfName}
        style={{ backgroundColor: COLORS.background }}
      />
      {stages.map((stage, idx) => (
        <View key={idx} style={styles.card}>
          <MtInput
            placeholder="Stage name"
            value={stage.name}
            onChangeText={(t) => {
              const next = [...stages];
              next[idx] = { ...stage, name: t };
              setStages(next);
            }}
            style={{ backgroundColor: COLORS.background }}
          />
          <Dropdown
            data={skills.map((s) => ({ value: s.skillId, label: s.name }))}
            labelField="label"
            valueField="value"
            value={stage.requiredSkillId}
            placeholder="Required skill"
            onChange={(item) => {
              const next = [...stages];
              next[idx] = { ...stage, requiredSkillId: item.value };
              setStages(next);
            }}
            style={styles.dropdown}
          />
        </View>
      ))}
      <MtButton
        title="Add Stage"
        onPress={() => setStages((prev) => [...prev, { name: '', requiredSkillId: null }])}
      />
      <MtButton
        title="Save Workflow"
        onPress={async () => {
          try {
            if (!wfName || stages.some((s) => !s.name || !s.requiredSkillId)) {
              Alert.alert('Validation', 'Name and all stage skills required');
              return;
            }
            await createWorkflow({
              name: wfName,
              description: wfName,
              stages: stages.map((s, i) => ({
                name: s.name,
                sortOrder: i,
                requiredSkillId: s.requiredSkillId,
              })),
            });
            setWfName('');
            setStages([{ name: 'Cutting', requiredSkillId: null }]);
            reload();
            Alert.alert('Success', 'Workflow created');
          } catch (e: any) {
            Alert.alert('Error', e?.response?.data?.message || e?.message);
          }
        }}
      />

      <Text style={styles.section}>Existing Workflows</Text>
      {workflows.map((wf) => (
        <View key={wf.workflowId} style={styles.card}>
          <Text style={styles.name}>{wf.name}</Text>
          {wf.stages?.map((s: any) => (
            <Text key={s.stageId}>
              {s.sortOrder}. {s.name} ({s.requiredSkillName})
            </Text>
          ))}
        </View>
      ))}

      <Text style={styles.section}>Assign Skills to Worker</Text>
      <Dropdown
        data={workers.map((w) => ({ value: w.userId, label: w.name }))}
        labelField="label"
        valueField="value"
        value={workerId}
        onChange={(item) => setWorkerId(item.value)}
        style={styles.dropdown}
      />
      <Dropdown
        data={skills.map((s) => ({ value: s.skillId, label: s.name }))}
        labelField="label"
        valueField="value"
        placeholder="Add skill to selection"
        onChange={(item) => {
          setSelectedSkillIds((prev) =>
            prev.includes(item.value) ? prev : [...prev, item.value],
          );
        }}
        style={styles.dropdown}
      />
      <Text>Selected: {selectedSkillIds.join(', ') || 'none'}</Text>
      <MtButton
        title="Assign Skills"
        onPress={async () => {
          try {
            if (!workerId || selectedSkillIds.length === 0) {
              Alert.alert('Validation', 'Pick worker and skills');
              return;
            }
            await assignSkills(workerId, selectedSkillIds);
            Alert.alert('Success', 'Skills assigned');
            setSelectedSkillIds([]);
          } catch (e: any) {
            Alert.alert('Error', e?.response?.data?.message || e?.message);
          }
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent },
  section: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  name: { fontWeight: '700', color: COLORS.textPrimary },
  skill: { paddingVertical: 4, color: COLORS.textSecondary },
  dropdown: {
    backgroundColor: COLORS.background,
    padding: 12,
    marginVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
