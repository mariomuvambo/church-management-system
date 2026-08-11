import {
View,
Text,
StyleSheet
} from "react-native";


export default function CategoryStats({

items=[]

}:any){


return (

<View style={styles.card}>


<Text style={styles.title}>

Categorias

</Text>



{
items.map(
(item:any,index:number)=>(


<View

key={index}

style={styles.row}

>


<Text style={styles.label}>

{item.category_name}

</Text>


<Text style={styles.value}>

{item.total} MT

</Text>


</View>


)

)

}



</View>

)


}



const styles=StyleSheet.create({

card:{

backgroundColor:"#fff",

padding:18,

borderRadius:18,

marginBottom:20,

},


title:{

fontWeight:"bold",

fontSize:17,

marginBottom:15,

},


row:{

flexDirection:"row",

justifyContent:"space-between",

marginBottom:10,

},


label:{

color:"#64748b"

},


value:{

fontWeight:"bold",

color:"#2563eb"

}


});