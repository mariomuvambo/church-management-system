import { Text } from "react-native";

export default function SectionTitle({title}:{title:string}){

return(

<Text

style={{

fontSize:22,

fontWeight:"bold",

marginTop:25,

marginBottom:15,

color:"#1e293b"

}}

>

{title}

</Text>

);

}