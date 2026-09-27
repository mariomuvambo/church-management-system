import { View, Text } from "react-native";

export default function ProgressCard({

title,

current,

target,

percent,

}:any){

return(

<View

style={{

backgroundColor:"#fff",

padding:18,

borderRadius:18,

marginBottom:15,

}}

>

<Text

style={{

fontWeight:"bold",

fontSize:17

}}

>

{title}

</Text>

<View

style={{

height:10,

backgroundColor:"#e5e7eb",

borderRadius:10,

marginVertical:15,

}}

>

<View

style={{

width:`${percent}%`,

backgroundColor:"#2563eb",

height:10,

borderRadius:10,

}}

>

</View>

</View>

<Text>

{current} / {target}

</Text>

</View>

);

}