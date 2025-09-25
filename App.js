import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Modal, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProgressBar } from 'react-native-paper';

export default function App() {
  const [actions, setActions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAction, setNewAction] = useState('');
  const [actionPoints, setActionPoints] = useState('');
  const [dailyGoal, setDailyGoal] = useState(3);
  const [today, setToday] = useState(new Date().toDateString());
  const [points, setPoints] = useState(0);
  const [goalReached, setGoalReached] = useState(false);

  useEffect(() => {
    loadActions();
  }, []);

  useEffect(() => {
    saveActions();
  }, [actions, points]);

  useEffect(() => {
    if (points >= 100) {
      setGoalReached(true);
    }
  }, [points]);

  const loadActions = async () => {
    try {
      const storedActions = await AsyncStorage.getItem('actions');
      const storedPoints = await AsyncStorage.getItem('points');
      if (storedActions) setActions(JSON.parse(storedActions));
      if (storedPoints) setPoints(JSON.parse(storedPoints));
    } catch (error) {
      console.log(error);
    }
  };

  const saveActions = async () => {
    try {
      await AsyncStorage.setItem('actions', JSON.stringify(actions));
      await AsyncStorage.setItem('points', JSON.stringify(points));
    } catch (error) {
      console.log(error);
    }
  };

  const addAction = () => {
    const pointsValue = parseInt(actionPoints);
    if (newAction.trim() === '' || isNaN(pointsValue) || pointsValue <= 0) {
      Alert.alert('Erro', 'Informe um nome para a ação e um valor de pontos válido.');
      return;
    }
    setActions([...actions, { id: Date.now().toString(), text: newAction, date: new Date().toDateString(), points: pointsValue }]);
    setPoints(points + pointsValue);
    setNewAction('');
    setActionPoints('');
    setModalVisible(false);
  };

  const deleteAction = (id) => {
    const actionToDelete = actions.find((item) => item.id === id);
    if (actionToDelete) {
      setPoints(points - actionToDelete.points);
    }
    setActions(actions.filter((item) => item.id !== id));
  };

  const renderAction = ({ item }) => (
    <View style={styles.actionItem}>
      <Text style={styles.actionText}>{item.text} ({item.points} pts)</Text>
      <TouchableOpacity style={styles.deleteButton} onPress={() => deleteAction(item.id)}>
        <Text style={styles.deleteButtonText}>Excluir</Text>
      </TouchableOpacity>
    </View>
  );

  const todayActions = actions.filter((item) => item.date === today);
  const dailyProgress = todayActions.length;
  const dailyGoalReached = dailyProgress >= dailyGoal;
  const progressRatio = Math.min(points / 100, 1);

  if (goalReached) {
    return (
      <View style={styles.congratsScreen}>
        <TouchableOpacity style={styles.closeButton} onPress={() => setGoalReached(false)}>
          <Text style={styles.closeButtonText}>X</Text>
        </TouchableOpacity>
        <Text style={styles.bigCongrats}>🎉 Parabéns! 🎉</Text>
        <Text style={styles.congratsMessage}>Você alcançou 100 pontos em ações sustentáveis! 🌱</Text>
        <ProgressBar progress={progressRatio} color='#16a34a' style={{ width: '80%', marginTop: 20 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EcoPoints ♻️</Text>
      <Text style={styles.subtitle}>Registre suas ações sustentáveis</Text>

      <View style={styles.goalContainer}>
        <Text style={styles.goalText}>Meta diária: {dailyGoal} ações</Text>
        <Text style={styles.progressText}>Progresso de hoje: {dailyProgress}/{dailyGoal}</Text>
        {dailyGoalReached && <Text style={styles.congratsText}>🎉 Você bateu sua meta de hoje! 🌱</Text>}
      </View>

      <View style={styles.pointsContainer}>
        <Text style={styles.pointsText}>Pontos acumulados: {points}/100</Text>
        <ProgressBar progress={progressRatio} color='#16a34a' style={{ marginTop: 10 }} />
      </View>

      <FlatList
        data={todayActions}
        keyExtractor={(item) => item.id}
        renderItem={renderAction}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma ação registrada hoje.</Text>}
      />

      <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
        <Text style={styles.addButtonText}>+ Adicionar Ação</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Nova Ação</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome da ação"
            value={newAction}
            onChangeText={setNewAction}
          />
          <TextInput
            style={styles.input}
            placeholder="Pontos da ação"
            keyboardType="numeric"
            value={actionPoints}
            onChangeText={setActionPoints}
          />
          <Button title="Adicionar" onPress={addAction} />
          <Button title="Cancelar" onPress={() => { setModalVisible(false); setNewAction(''); setActionPoints(''); }} color="red" />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0fdf4', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 5, color: '#166534' },
  subtitle: { fontSize: 16, marginBottom: 20, color: '#16a34a' },
  goalContainer: { marginBottom: 20, padding: 15, backgroundColor: '#d1fae5', borderRadius: 10 },
  goalText: { fontSize: 16, color: '#065f46' },
  progressText: { fontSize: 16, fontWeight: 'bold', color: '#047857', marginTop: 5 },
  congratsText: { marginTop: 10, fontSize: 16, fontWeight: 'bold', color: '#166534' },
  pointsContainer: { marginBottom: 20, padding: 15, backgroundColor: '#bbf7d0', borderRadius: 10 },
  pointsText: { fontSize: 18, fontWeight: 'bold', color: '#065f46' },
  actionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#bbf7d0', borderRadius: 10, marginBottom: 10 },
  actionText: { fontSize: 16, color: '#065f46' },
  deleteButton: { backgroundColor: '#dc2626', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  deleteButtonText: { color: '#fff', fontWeight: 'bold' },
  addButton: { backgroundColor: '#16a34a', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  addButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  modalContainer: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, color: '#166534' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 15 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#6b7280' },
  congratsScreen: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0fdf4', padding: 20 },
  bigCongrats: { fontSize: 32, fontWeight: 'bold', color: '#166534', marginBottom: 20 },
  congratsMessage: { fontSize: 20, color: '#047857', textAlign: 'center' },
  closeButton: { position: 'absolute', top: 40, right: 20, backgroundColor: '#dc2626', borderRadius: 20, padding: 10 },
  closeButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});
