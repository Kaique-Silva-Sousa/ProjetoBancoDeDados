import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import {
  Clock,
  DollarSign,
  MapPin,
  Users
} from 'lucide-react-native';

import { supabase } from './supabasecon';

const { width } = Dimensions.get('window');

const organizer = {
  photo: 'https://randomuser.me/api/portraits/men/32.jpg'
};

export default function HomeScreen() {

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  useFocusEffect(
    useCallback(() => {
      carregarJogos();
    }, [])
  );

  async function carregarJogos() {
    console.log('📡 Buscando partidas...');

    try {
      const { data, error } = await supabase
        .from('fato_Matches')
        .select('*')
        .order('id', { ascending: false });

      console.log('📦 RAW DATA RECEBIDO:', data);

      if (error) {
        console.log('❌ ERRO SUPABASE (SELECT):', error);
        return;
      }

      setMatches(data || []);
    } catch (err) {
      console.log('❌ ERRO GERAL:', err);
    } finally {
      setLoading(false);
    }
  }

  async function excluirPartida(id) {

    console.log('🗑 DELETE ID:', id);

    const numericId = Number(id);

    const { data, error } = await supabase
      .from('fato_Matches')
      .delete()
      .eq('id', numericId)
      .select();

    console.log('📤 DELETE RESULT:', { data, error });

    if (error) {
      Alert.alert('Erro Supabase', error.message);
      return;
    }

    setMatches(prev =>
      prev.filter(item => Number(item.id) !== numericId)
    );
  }

  function iniciarEdicao(match) {
    setEditingId(match.id);
    setEditName(match.nome);
  }

  function cancelarEdicao() {
    setEditingId(null);
    setEditName('');
  }

  async function salvarEdicao(id) {

    const numericId = Number(id);

    const { error } = await supabase
      .from('fato_Matches')
      .update({ nome: editName })
      .eq('id', numericId)
      .select();

    if (error) {
      Alert.alert('Erro Supabase', error.message);
      return;
    }

    setMatches(prev =>
      prev.map(item =>
        Number(item.id) === numericId
          ? { ...item, nome: editName }
          : item
      )
    );

    cancelarEdicao();
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: '#fff' }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>

      {matches.map((match) => (

        <View key={match.id} style={styles.card}>

          {/* HEADER */}
          <View style={styles.organizerHeader}>

            <View style={styles.leftHeader}>
              <Image
                source={{ uri: organizer.photo }}
                style={styles.organizerPhoto}
              />

              <View>
                <Text style={styles.organizerName}>
                  {match.dono_partida}
                </Text>

                <Text style={styles.postMeta}>
                  {match.created_at}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>

              <TouchableOpacity onPress={() => iniciarEdicao(match)}>
                <Text style={{ color: '#4caf50', fontSize: 12 }}>
                  Editar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => excluirPartida(match.id)}>
                <Text style={{ color: 'red', fontSize: 12 }}>
                  Excluir
                </Text>
              </TouchableOpacity>

            </View>

          </View>

          {/* IMAGEM */}
          <Image
            source={{
              uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSI1L8vYnBwwj2ENWspkZUd8bzH4_TGYUBFvg&s'
            }}
            style={styles.courtImage}
          />

          {/* CONTEÚDO */}
          <View style={styles.cardContent}>

            {editingId === match.id ? (
              <View>

                <Text style={{ color: '#4caf50', fontSize: 12, marginBottom: 6 }}>
                  ✏️ MODO EDIÇÃO ATIVO
                </Text>

                <TextInput
                  value={editName}
                  onChangeText={setEditName}
                  autoFocus
                  style={styles.gameTitle}
                />

                <View style={{ flexDirection: 'row', marginTop: 10, gap: 15 }}>

                  <TouchableOpacity onPress={() => salvarEdicao(match.id)}>
                    <Text style={{ color: '#00ff88', fontWeight: 'bold' }}>
                      SALVAR
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={cancelarEdicao}>
                    <Text style={{ color: '#ff5555', fontWeight: 'bold' }}>
                      CANCELAR
                    </Text>
                  </TouchableOpacity>

                </View>

              </View>
            ) : (
              <Text style={styles.gameTitle}>
                {match.nome}
              </Text>
            )}

            {/* LOCAL */}
            <View style={styles.infoRow}>
              <MapPin color="#4caf50" size={16} />
              <Text style={styles.text}>{match.local}</Text>
            </View>

            {/* PREÇO */}
            <View style={styles.infoRow}>
              <DollarSign color="#4caf50" size={16} />
              <Text style={styles.text}>
                R$ {match.preco ?? '10,00'}
              </Text>
            </View>

            {/* HORÁRIO */}
            <View style={styles.infoRow}>
              <Clock color="#4caf50" size={16} />
              <Text style={styles.text}>
                {match.horario ?? '20:00 - 22:00'}
              </Text>
            </View>

            {/* JOGADORES */}
            <View style={styles.infoRow}>
              <Users color="#fff" size={18} />
              <Text style={styles.text}>
                {match.jogadores_confirmados ?? 0} de {match.total_jogadores ?? 12} jogadores confirmados
              </Text>
            </View>

          </View>

        </View>

      ))}

    </ScrollView>
  );
}
const styles = StyleSheet.create({

  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center'
  },

  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 10
  },

  card: {
    width: '92%',
    maxWidth: 500,
    alignSelf: 'center',
    backgroundColor: '#121212',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#262626'
  },

  organizerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10
  },

  leftHeader: {
    flexDirection: 'row',
    alignItems: 'center'
  },

  organizerPhoto: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 10
  },

  organizerName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },

  postMeta: {
    color: '#8e8e8e',
    fontSize: 11
  },

  courtImage: {
    width: '100%',
    height: 280
  },

  cardContent: {
    padding: 12
  },

  gameTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },

  text: {
    color: '#f5f5f5',
    marginLeft: 8,
    fontSize: 14
  },

  slotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },

  slotsText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 13
  },

  button: {
    backgroundColor: '#0095f6',
    marginTop: 12,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },

  buttonText: {
    color: '#fff',
    fontWeight: '600'
  },

  interactionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderColor: '#262626',
    paddingVertical: 10
  },

  interactionButton: {
    flexDirection: 'row',
    alignItems: 'center'
  },

  interactionText: {
    color: '#999',
    marginLeft: 6,
    fontSize: 13
  }

});