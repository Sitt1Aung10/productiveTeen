import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { ClassCard } from '../../src/components/ClassCard';
import { useListings } from '../../src/context/ListingsContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
export default function Saved(){const insets=useSafeAreaInsets();const {listings,savedIds,toggleSaved}=useListings();const items=listings.filter(x=>savedIds.includes(x.id));return <ScrollView style={s.screen} contentContainerStyle={[s.content,{paddingTop:insets.top+18,paddingBottom:insets.bottom+20}]}><Text style={s.title}>သိမ်းထားသော သင်တန်းများ</Text><Text style={s.sub}>စိတ်ဝင်စားသော သင်တန်းများကို ဒီမှာကြည့်နိုင်ပါသည်။</Text>{items.length?items.map(x=><ClassCard key={x.id} item={x} saved onSave={()=>toggleSaved(x.id)} onPress={()=>router.push({pathname:'/class/[id]',params:{id:x.id}})}/>):<Text style={s.empty}>သိမ်းထားသော သင်တန်းမရှိသေးပါ။ သင်တန်းကတ်ပေါ်ရှိ နှလုံးပုံကို နှိပ်ပြီး သိမ်းထားနိုင်ပါသည်။</Text>}</ScrollView>}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:'#FBF6F2'},content:{padding:20,paddingTop:20,paddingBottom:20},title:{fontSize:25,fontWeight:'900',color:'#20243A'},sub:{color:'#898F9E',marginTop:5,marginBottom:20},empty:{marginTop:70,textAlign:'center',fontSize:14,lineHeight:22,color:'#858B99',paddingHorizontal:25}});
