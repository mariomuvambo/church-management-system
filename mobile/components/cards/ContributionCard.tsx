import { router } from "expo-router";

import Card from "./Card";

import CardTitle from "../common/CardTitle";

import InfoRow from "../common/InfoRow";


type Props = {

    contribution:any;

};


export default function ContributionCard({

    contribution,

}:Props){


return (

<Card

onPress={()=>


router.push(
`/contributions/${contribution.id}`
)


}

>


<CardTitle>

{contribution.member_name}

</CardTitle>


<InfoRow

icon="folder"

text={
contribution.category_name
}

/>


<InfoRow

icon="cash"

text={`${contribution.amount} MT`}

color="#16a34a"

/>


<InfoRow

icon="calendar"

text={
contribution.contribution_date
}

/>



</Card>


);


}