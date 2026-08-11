import {
    Text,
    StyleSheet
} from "react-native";


export default function CardTitle({

children

}:{
children:React.ReactNode
}){


return (

<Text style={styles.title}>

{children}

</Text>

);


}


const styles=StyleSheet.create({

title:{

fontSize:17,

fontWeight:"700",

color:"#1e293b",

}

});