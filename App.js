import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import { StyleSheet } from 'react-native';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { use, useEffect, useState } from "react";
import richcath from "./assets/richcat.jpeg";
import Checkbox  from 'expo-checkbox';
import { MaterialIcons } from '@expo/vector-icons';
import EmojiPicker from 'react-native-emoji-chooser'; //baixar o plugin depois
import { Alert, 
          Image, 
          Button, 
          Text, 
          TextInput,
          TouchableOpacity, 
          FlatList, 
          SafeAreaView, 
          KeyboardAvoidingView, 
          Platform } from 'react-native';     
//import symbolicateStackTrace from 'react-native/Libraries/Core/Devtools/symbolicateStackTrace';

LogBox.ignoreLogs(['Warning:']);

const primeirasTarefas = [
  {id: 1, texto: 'Comprar um Ap', emoji: '💸', categoria: 'Financeiro', feita: false },
  {id: 2, texto: 'Sair com a Nat', emoji: '💗', categoria: 'Relacionamento', feita: false },
  {id: 3, texto: 'Comprar creatina', emoji: '💪', categoria: 'Academia', feita: false },
  {id: 4, texto: 'Comprar um i30', emoji: '🚗', categoria: 'Sonhos', feita: false },
  {id: 5, texto: 'Fazer atividadae mobile', emoji: '📱', categoria: 'Trabalhos', feita: false },  
];



function formatarData(){                               //data do inicio
  return new Date().toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}



export default function App() {

const [listaAtividade, setListaAtividade] = useState(primeirasTarefas);

const [atividade, setAtividade] = useState('');
const [emoji, setEmoji] = useState('😉');
const [categoria, setCategoria] = useState('');

const [modalVisivel, setModalVisivel] = useState(false); //modal
const [pickerAberto, setPickerAberto] = useState(false); //picker emojis

const incompletas = listaAtividade.filter(item => !item.feita); //nao feota
const realizadas = listaAtividade.filter(item => item.feita); //feita

function marcarFeita(id) {
  const novaLista = listaAtividade.map(item => item.id === id ? { ...item, feita: !item.feita} : item);
  setListaAtividade(novaLista);
}

function adicionarTarefa(){
  if (!atividade.trim()) return;

  const novaTarefa = {
    id: new Date().getTime(),
    texto: atividade.trim(),
    emoji: emoji,
    categoria: categoria.trim() || 'Geral',
    feita: false,
  };

  setListaAtividade([novaTarefa, ...listaAtividade]);

  //pra limpar o formulario e  fechar o modal 
  setAtividade(''); 
  setEmoji('😉');
  setCategoria('');
  setPickerAberto(false);
  setModalVisivel(false);
}


/*ajustado, tava stylesheet*/
return (
  
    <View style={styles.tela}>     
      <StatusBar style="dark" />

    <View style={styles.cabecalho}>
    <Text style={styles.data}>{formatarData()}</Text> 
    <Text style={styles.contador}>{incompletas.length}, {realizadas.length} realizadas</Text>
    </View>

    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}> 

        {/* secao das nao feitas */}
      <Text style={styles.secao}>Incompletas</Text>                       
      {incompletas.map((item) =>(
        <ItemTarefa key={item.id} item={item} onToggle={() => marcarFeita(item.id)} />
      ))} 

        {/* secao das feitas */}
      <Text style={[styles.secao, {marginTop: 24}]}>Realizadas</Text>                 
      {realizadas.map((item) => (
        <ItemTarefa key={item.id} item={item} onToggle={() => marcarFeita(item.id)} />
      ))}

      <View style={{ height: 100}}/>

    </ScrollView>

    {/* botao fab */}
    <TouchableOpacity style={styles.fab} onPress={() => setModalVisivel(true)}> 
      <MaterialIcons name="add" size={32} color="#fff"/>
    </TouchableOpacity>

    <Modal
      visible={modalVisivel}
      transparent={true}
      animationType='slide'
      onRequestClose={() => setModalVisivel(false)}
    >
        {/* pressable pra tocar fora da tela do modal */}
        <Pressable
          style={styles.overlay}
          onPress={() => {setPickerAberto(false); setModalVisivel(false);
          }} 
        >
          
          {/* evita o teclado do ze delivery */}
          <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >

              <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}> 

                <Text style={styles.label}>Tarefa</Text>
                <TextInput
                style={styles.input}
                placeholder="Ex: treinar em casa"
                placeholderTextColor="#aaa"
                value={atividade}
                onChangeText={setAtividade}
                /> 

                <View style={styles.linha}>
                  <View>
                    <Text style={styles.label}>Emoji</Text>
                    <TouchableOpacity
                    style={styles.botaoEmoji}
                    onPress={() => setPickerAberto(v => !v)}
                    >
                      <Text style={{fontSize: 24}}>{emoji}</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{flex: 1}}>
                    <Text style={styles.label}>categoria</Text>
                    <TextInput
                    style={styles.input}
                    placeholder="Mercado"
                    placeholderTextColor='#aaa'
                    value={categoria}
                    onChangeText={setCategoria}
                    />
                  </View>
                </View>

              {pickerAberto && (
                <View style={styles.pickerWrapper}>
                  <EmojiPicker
                    onEmojiSelected={(e) => {
                      setEmoji(e);
                      setPickerAberto(false);
                    }}
                  />
                </View>
              )}

              <TouchableOpacity style={styles.botaoCriar} onPress={adicionarTarefa}>
                <Text style={styles.botaoCriarTexto}>Criar</Text>
              </TouchableOpacity>

              </Pressable>
          </KeyboardAvoidingView> 
        </Pressable>
    </Modal>
    </View>
  );
}

function ItemTarefa({item, onToggle}){
  return (
    <View style={styles.item}>
      <Checkbox
      value={item.feita}
      onValueChange={onToggle}
      color={item.feita ? '#7B4FBE' : undefined}
      style={styles.checkbox}
      />
      <View style={{flex: 1}}>
        <Text style={[styles.itemTexto, item.feita && styles.riscado]}>
          {item.texto}
        </Text>
        
        {!item.feita && (
          <Text style={styles.itemCategoria}>{item.emoji} {item.categoria}</Text>
        )}
         </View>

    </View>
  );
}

const ROXO = '#750577';
 
const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingTop: 60,
  },
  cabecalho: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  data: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  contador: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  secao: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
 
  /* Item da lista */
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  checkbox: {
    marginTop: 2,
    marginRight: 12,
    borderRadius: 4,
  },
  itemTexto: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  riscado: {
    textDecorationLine: 'line-through',
    color: '#aaa',
    fontWeight: '400',
  },
  itemCategoria: {
    fontSize: 12,
    color: ROXO,
    marginTop: 4,
  },
 
 /* FAB */
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: ROXO,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: ROXO,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
 
 /* modal */
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1a1a1a',
    backgroundColor: '#fafafa',
    marginBottom: 16,
  },
  linha: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  botaoEmoji: {
    width: 52,
    height: 44,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fafafa',
    marginBottom: 16,
    marginRight: 12,
  },
 
  /* emoji picker com a altura fixa */
  pickerWrapper: {
    height: 250,
    flexShrink: 1,
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
  },
 
  /* botao criar */
  botaoCriar: {
    backgroundColor: ROXO,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  botaoCriarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});






