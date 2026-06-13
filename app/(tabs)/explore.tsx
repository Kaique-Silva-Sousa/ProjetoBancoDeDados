import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { supabase } from './supabasecon';

export default function HomeScreen() {

  useEffect(() => {
    testarConexao();
  }, []);

  async function testarConexao() {
    console.log('Supabase', supabase)
    const { data, error } = await supabase
      .from('fato_Matches')
      .select('*');

    if (error) {
      console.log('ERRO:', error);
    } else {
      console.log('SUCESSO:', data);
    }
  }

  return (
    <View>
      <Text>Teste Supabase</Text>
    </View>
  );
}