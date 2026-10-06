import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
const purple='#635BFF';
export default function TabLayout(){return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:purple,tabBarInactiveTintColor:'#9AA0AE',tabBarStyle:{height:78,paddingTop:9,paddingBottom:14,borderTopColor:'#EEF0F5',backgroundColor:'#fff'},tabBarLabelStyle:{fontSize:10,fontWeight:'600'}}}>
 <Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size})=><Ionicons name="home" color={color} size={size}/>}}/>
 <Tabs.Screen name="explore" options={{title:'Explore',tabBarIcon:({color,size})=><Ionicons name="map" color={color} size={size}/>}}/>
 <Tabs.Screen name="saved" options={{title:'Saved',tabBarIcon:({color,size})=><Ionicons name="heart" color={color} size={size}/>}}/>
 <Tabs.Screen name="messages" options={{title:'Messages',tabBarIcon:({color,size})=><Ionicons name="chatbubble-ellipses" color={color} size={size}/>}}/>
 <Tabs.Screen name="provider" options={{title:'Provider Hub',tabBarIcon:({color,size})=><Ionicons name="grid" color={color} size={size}/>}}/>
 </Tabs>}
