from contributions.repositories import (
    ContributionRepository
)



class ContributionService:


    repository = ContributionRepository()



    @classmethod
    def total(
        cls,
        month=None,
        year=None
    ):

        return (
            cls.repository
            .get_total(
                month,
                year
            )
        )