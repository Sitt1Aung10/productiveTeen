import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { ClassCard } from '@/src/components/ClassCard';
import { useListings } from '@/src/context/ListingsContext';
export default function Saved(){const {listings,savedIds,toggleSaved}=useListings();const items=listings.filter(x=>savedIds.includes(x.id));return <ScrollView style={s.screen} contentContainerStyle={s.content}><Text style={s.title}>Saved classes</Text><Text style={s.sub}>Your shortlist, all in one place</Text>{items.length?items.map(x=><ClassCard key={x.id} item={x} saved onSave={()=>toggleSaved(x.id)} onPress={()=>router.push({pathname:'/class/[id]',params:{id:x.id}})}/>):<Text style={s.empty}>No saved classes yet. Tap the heart on a class to keep it here.</Text>}</ScrollView>}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:'#F7F8FC'},content:{padding:20,paddingTop:62,paddingBottom:30},title:{fontSize:25,fontWeight:'900',color:'#20243A'},sub:{color:'#898F9E',marginTop:5,marginBottom:20},empty:{marginTop:70,textAlign:'center',fontSize:14,lineHeight:22,color:'#858B99',paddingHorizontal:25}});
